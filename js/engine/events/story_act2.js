// Act II, the Rising Flame: a larger map, a restless sister, a queen, a holy man, and people carrying doors.
// The turn itself (the tally, the rake, the tomb) is in spine.js; the north is in north.js. Spoilers throughout.
import { decision, wall } from '../events.js';
import { home, bond, flag, harmed, who, chose, marketFull, seen, status, revealed, winter, owns, shutIn } from '../data/storylib.js';
import { standsIn } from '../data/houses.js';
import { PROVINCES } from '../data/provinces.js';
const THEIRS = { stonekin: `the miners of the mountains`, fens: `the smugglers of the marshes` };
// whose the swallowed town was; some of them had been yours before
const whose = c => { const h = c && c.h; if (!h || ['rebels', 'grey', 'player', 'lanternford'].indexOf(h) >= 0) return ``; const n = THEIRS[h] || `{h}`; return PROVINCES[c.p] && PROVINCES[c.p].owner === 'player' ? `, which ${n} had taken from you` : `, which belonged to ${n}`; };

const thessaly = S => who(S, 'warden') === 'thessaly';
const there = (S, h) => !!status(S, h);                          // the house still exists
const PATRON = { chancellor: 'merrow', marshal: 'dravane', whisperer: 'sarn' };
const patronOf = S => PATRON[(S.traitor && S.traitor.seat) || 'chancellor'];

decision({
  id: 'act_two', kind: 'story', title: 'They moved your border', scene: 'village', speaker: 'petitioner', speakerName: 'A girl from across the border', order: 0, urgent: true, first: true,
  trigger: S => S.t >= 12 && (S.flags.act || 1) < 2,
  text: S => `Last night thirty families on the other side of your border dug up the boundary stones. They carried them half a mile, and put them down again behind their own houses. So now they live in your kingdom.\nThey have sent a girl` + (shutIn(S) ? `, who crept through the enemy's camp to you` : ` to tell you`) + `. "We'd like to be yours," she says. "What happens now?" Your council would like to know that too. Your kingdom has begun to grow. How should it go on?`,
  options: [
    { id: 'sword', label: 'Take more land by force', hint: 'With your army. It worked for the old kings.',
      effects: [{ unit: 'menatarms' }, { dread: 3 }, { lords: 4,
      why: "Land is what they inherited, and they would all like some more of it." }], hidden: [{ do: 'begin_act', n: 2 }, { flag: 'path_sword' }],
      advocate: 'marshal', outcome: `{marshal}, your marshal, spreads the big map out on the table, and begins to put little flags into it. The girl is allowed to put in one of them. By evening you have to send somebody out to buy more flags.`,
      council: { marshal: ["We'll have a new company by summer. Your lords will like it, and our neighbours will fear us.", "I'll have a new company ready by summer, {grace}, and nobody will mind.", "Every ruler around you has somebody who counts your soldiers."] } },
    { id: 'ring', label: 'Make friends with your neighbours', hint: 'Write to them now, before they get angry about the stones.',
      effects: [{ rel: 6, house: 'all',
      why: "Your letter came before anybody had complained." }, { honor: 2 }], hidden: [{ do: 'begin_act', n: 2 }, { flag: 'path_ring' }],
      advocate: 'whisperer', outcome: `That night you write to every great house, in your own hand. You would rather have friends than fields, you tell them. Only two of the letters have lies in them.`,
      council: { whisperer: ["They'll be pleased, {grace}. They'll also wonder what you want from them.", "By summer they'll all be our friends, {grace}.", "They liked your letters. But a letter isn't a friend yet."] } },
    { id: 'ledger', label: 'Ask her what her people need', hint: 'Look after the people you have. It makes you rich, slowly.',
      effects: [{ grant: 'market', p: 'seat' }, { gold: 40 }, { commons: 3,
      why: "Nobody had ever asked them for a list before." }], hidden: [{ do: 'begin_act', n: 2 }, { flag: 'path_ledger' }],
      advocate: 'chancellor', outcome: `She has a list. They need a bridge, a midwife, and somewhere to sell their cheese. You see to all three. On the first market day people come from four valleys. The girl brings you a cheese that weighs more than she does.`,
      council: { chancellor: ["It's a small thing, {grace}. But it will bring in a little more every year.", "We'll be rich by the end of the year, {grace}.", "One market full of cheese doesn't make anybody rich. It brings in a little, every season."] } },
  ],
});
decision({
  id: 'liora_task', kind: 'story', title: 'Your sister wants a real job', scene: 'hall', speaker: 'liora', order: 10,
  trigger: S => S.t >= 12 && S.t <= 15 && home(S) && S.liora.role === 'court',
  text: `Your sister Liora is twenty-two, and somebody has asked her to pour the wine for your guests once too often. She pours it. She fills the glass to the top, and doesn't stop. Everybody at the high table watches the wine run toward them across the cloth, and nobody dares to say a word.\n"Give me something to do," says your sister, "or I'm going to find something."`,
  options: [
    { id: 'envoy', label: 'Let her speak for you abroad', hint: "Nobody can bribe her. She'd be away for months.",
      effects: [{ liora: 'envoy' }, { rel: 4, house: 'all' }], hidden: [{ inc: 'bond' }],
      outcome: `She learns six different ways to curtsy, and uses none of them. Lady Ysolde of Merrow writes to ask if your sister is always like that. She would like her to come again.`,
      council: { whisperer: ["They'll remember her, {grace}. Most of them never meet anybody who says what she thinks.", "She'll insult somebody before the first dinner is over, and we'll have to apologise for her.", "She did insult somebody. It was the most interesting dinner that Lady Ysolde had been to in years."] } },
    { id: 'commander', label: 'Give her soldiers to lead', hint: 'She will be good at it. She will ride too far ahead.',
      effects: [{ liora: 'commander' }, { lords: 3,
      why: "One of the royal family rides with the army again." }, { unit: 'riders' }], hidden: [{ inc: 'bond' }],
      outcome: `{marshal}, your marshal, gives her the newest troop in the whole army: farm boys on borrowed horses, and a mule. By the end of the month every one of them is wearing a knitted hat. So is the mule.`,
      council: { marshal: ["They'll follow her anywhere. I'm only worried about where.", "Grown men won't take orders from a girl who has never been in a battle, {grace}.", "In two weeks she knew every one of them by name, and their horses too."] } },
    { id: 'court', label: 'Put her in charge of the city', hint: 'You never have time for it. She would be fair, and loud.',
      effects: [{ liora: 'court' }, { commons: 7 }, { unrest: -8, p: 'seat' }], hidden: [{ inc: 'bond' }, { flag: 'liora_city' }],
      outcome: `She starts with the bakers. Within a month all of them are afraid of her. For the first time since your grandfather's day, a one-pound loaf of bread weighs one pound.`,
      council: { chancellor: ["The people will love her for it. The bakers won't.", "It's mostly drains and quarrels, {grace}. In a month she'll be bored with it.", "She wasn't bored for a minute. Every second loaf in the city weighed too little, and she had brought her own scales."] } },
  ],
});
decision({
  id: 'liora_at_work', kind: 'story', title: 'How your sister is doing', scene: 'kitchen', speaker: 'liora', order: 25, patient: 20,
  trigger: S => S.t >= 15 && S.t <= 25 && home(S) && !!chose(S, 'liora_task') && S.t >= seen(S, 'liora_task') + 3,
  text: S => ({
    envoy: `Your sister Liora travels from court to court for you. Today a letter has come from her, seven pages long. She has been seasick on a river. Two people have asked her to marry them, one of them by mistake.\nThe last page isn't about anything. She just didn't want to stop writing. She doesn't say that she is lonely. At the bottom she has drawn a tiny bowl with five walnuts, for your old game.`,
    commander: `Your sister Liora leads a troop of riders for you now. Yesterday they met sixty robbers, and there were only thirty of them. She rode in first, without orders, shouting something about boots. They won.\nWhen you come to your room tonight, she is asleep in your chair with one arm bandaged. She has bled all over a map that belonged to your grandfather. She has put a cushion under the wrong arm.`,
  }[S.liora.role] || `Your sister Liora looks after the city for you. It's almost dawn, and there is still a light on in her house for the poor. You find her asleep on the floor, sitting up between two old women, with a spoon in her hand.\nOver every bed she has written a name on the wall, in chalk, and next to it what that person likes to be called. Over one of the beds it only says: "Not Granny."`),
  options: [
    { id: 'home', label: S => (S.liora.role === 'envoy' ? 'Write back seven pages' : 'Put a blanket on her'), hint: S => (S.liora.role === 'envoy' ? 'About nothing at all. It will take you all night.' : 'And sit with her until she wakes. Your work can wait.'),
      effects: [{ unrest: 3, p: 'seat',
      why: "People waited at your door that day, and nobody opened it." }], hidden: [{ inc: 'bond' }],
      outcome: S => (S.liora.role === 'envoy' ? `You tell her what there was for supper, and who has quarrelled with whom, and what the dog did. At the bottom you draw the bowl again, with four walnuts in it. It's her turn.`
        : `She doesn't wake up. She says, very clearly, "Take two," and turns over. In her sleep she is playing the game with the walnuts. You stay for a while, to hear who wins.`) },
    { id: 'more', label: 'Give her more power', hint: "With your seal on it. Some of your lords still call her a child.",
      effects: [{ lords: -3,
      why: "They have to ask your little sister for permission now." }, { commons: 5, why: "She is the one who comes and looks." }, { honor: 2 }], hidden: [{ flag: 'liora_trusted' }],
      outcome: S => (S.liora.role === 'envoy' ? `You make it official, with your seal on it, and send it down the river. She sends you back a copy, in which she has corrected the spelling. She has kept the one with the seal.` : `You make it official, with your seal on it. She reads it twice. "There's a spelling mistake," says Liora. After that she carries it in her boot. Sometimes, when she thinks that nobody is looking, she takes it out and reads it again.`),
      council: { chancellor: ["The people will be glad of it. Your lords will ask what you'll give her next.", "Nobody will mind, {grace}. Your lords have always liked her.", "They had liked her as long as she had nothing to decide."] } },
    { id: 'less', label: S => ({ envoy: 'Tell her to stay closer to home', commander: 'Tell her not to ride in first' }[S.liora.role] || 'Tell her to sleep at home'), hint: "You nearly lost her once. She won't thank you for it.",
      effects: [{ commons: -2,
      why: "They notice that she doesn't come by so often." }, { lords: 3,
      why: "They think that she goes too far, and they are glad that you said so." }], hidden: [{ flag: 'liora_careful' }],
      outcome: S => (S.liora.role === 'envoy' ? `"You sound exactly like Father," she writes back. It's what she has always said to hurt you. This time she has crossed it out. She has made sure that you can still read it.` : `"You sound exactly like Father," she says. It's what she has always said to hurt you. This time she hears herself say it, and stops. She doesn't seem to know any more if it is an insult.`) },
  ],
});
decision({
  id: 'thessaly_listens', kind: 'story', title: 'The fire has gone quiet', scene: 'hearth', speaker: 'warden', order: 23,
  trigger: S => S.t >= 14 && S.t <= 19 && !revealed(S) && thessaly(S),
  text: S => `In the middle of the night somebody is talking under the castle. It's Mother Thessaly, who tends the magic fire. She is sitting on the lowest step in her nightgown, with her good ear to the flames.\n` +
    (chose(S, 'quiet_village') ? `"You came home from that dead village, and you couldn't look at me," she says. "So I asked the fire where it gets its warmth from. It has always answered me, in its way. It's gone quiet, child."`
      : `"I talk to it," she says. "You do, after forty years. And it has always answered me, in its way. Tonight I asked it something new: where it gets its warmth from." She makes room for you. "It's gone quiet, child."`),
  options: [
    { id: 'sit', label: 'Sit down and listen with her', hint: "You can't sleep anyway.",
      effects: [{ loyalty: 8, seat: 'warden' }, { unrest: 3, p: 'seat',
      why: "You slept until noon, and the whole town had to wait for you." }], hidden: [{ flag: 'sat_with_thessaly' }],
      outcome: `You sit there until it gets light. When you listen closely, the fire makes a sound like somebody turning over in the next room. Twice you think that it's about to say something.` },
    { id: 'prayers', label: 'Order a week of prayers', hint: "With singing, day and night. Perhaps it's only lonely.", req: S => (chose(S, 'quiet_village') ? "You can't pray to it. Not since you saw that village." : null),
      effects: [{ keepers: 6 }, { gold: -25, scale: true }, { rel: 4, house: 'sarn',
      why: "The Luminary has sent you the words of a new hymn." }], hidden: [{ ash: 4 }], agenda: 'sarn',
      outcome: `They sing to it for a week, and the fire burns higher than it has in years. You can feel it in your teeth. "There," people say to one another on the way home. "It was only lonely."`,
      council: { whisperer: [null, "The priests will be happy, {grace}, and a few songs can't hurt anybody.", "When a fire burns higher, it takes more warmth from somebody. That week it burned higher than it had in years.", 'fire_tally_2'] } },
    { id: 'bed', label: 'Take her up to bed', hint: 'She is an old woman, and she has no slippers on.',
      effects: [{ loyalty: 3, seat: 'warden' }], hidden: [],
      outcome: `She lets you take her arm. She weighs hardly more than her shawl. Halfway up the stairs she stops and looks back down. "It knew what I was asking," says Thessaly.` },
  ],
});
const pact = h => S => status(S, h) === 'pact';
decision({
  id: 'two_heralds', kind: 'story', outside: true, title: 'Two brothers in one war', scene: 'hall', speaker: 'herald', speakerName: 'The two messengers', order: 26, long: true,
  trigger: S => S.t >= 16 && S.t <= 20 && there(S, 'dravane') && there(S, 'sarn') && ['war', 'ally'].indexOf(status(S, 'dravane')) < 0 && status(S, 'sarn') !== 'war' && !standsIn(S, 'sarn'),
  text: `Queen Seraphine of Dravane is marching against Sarn, the holy city of the Luminary. Both of them want your help. Their messengers have reached your door at the same moment, one in black for the Queen, one in white for Sarn. "After you," they say to each other. They are brothers.\nBoth ask you loudly for soldiers. Later the one in black waits for you on the stairs. "Please don't help us," he whispers. "My brother stands in their front row." Behind the next pillar his brother is waiting, to ask the same.`,
  options: [
    { id: 'black', label: 'Stand with the Queen', req: S => ({ ally: 'Sarn is your ally.', vassal: 'Sarn has sworn to follow you.' }[status(S, 'sarn')] || null),
      hint: S => (pact('sarn')(S) ? 'You have a pact with Sarn. This would end it.' : S.traitor && S.traitor.seat === 'marshal' && (S.traitor.exposed || S.traitor.struck) ? "She had your father killed. But she has an army and a dragon." : "She has an army and a dragon. His brother is on the other side."),
      effects: [{ do: 'pact_over', house: 'sarn', sure: true, if: pact('sarn') }, { honor: -8, if: pact('sarn'), why: "You had given the Luminary your word." }, { rel: 14, house: 'dravane' }, { rel: -14, house: 'sarn',
      why: "You have sent soldiers against a holy city." }, { keepers: -4,
      why: "They have to pray for his soldiers and for yours at the same time." }], hidden: [{ flag: 'sided', v: 'dravane' }, { later: 'one_herald', in: 3 }], agenda: 'dravane',
      outcome: `You tell them together. The one in black says that his Queen is grateful. His voice breaks, and he has to say it twice. The one in white folds his letter smaller and smaller. That evening his brother brings him a chair, and sits down on the floor beside it.`,
      council: { marshal: ["With us she'll win, and she'll remember it. So will your priests.", "With us she'll win by harvest, and everybody will be glad that it was short.", "Half of your people pray to the Luminary. They didn't care how short it was."] } },
    { id: 'white', label: 'Stand with the Luminary', req: S => ({ ally: 'The Queen is your ally.', vassal: 'The Queen has sworn to follow you.' }[status(S, 'dravane')] || null),
      hint: S => (pact('dravane')(S) ? 'You have a pact with the Queen. This would end it.' : S.traitor && S.traitor.seat === 'whisperer' && (S.traitor.exposed || S.traitor.struck) ? "He had your father killed. But half of your people pray to him." : "Your own priests pray to him. But the Queen has a dragon."),
      effects: [{ do: 'pact_over', house: 'dravane', sure: true, if: pact('dravane') }, { honor: -8, if: pact('dravane'), why: "You had given the Queen your word." }, { rel: 14, house: 'sarn',
      why: "Hardly anybody dares to help him against a dragon." }, { rel: -14, house: 'dravane',
      why: "Your soldiers stood in the way of hers." }, { keepers: 5,
      why: "You have stood up for the man they pray to." }], hidden: [{ flag: 'sided', v: 'sarn' }, { later: 'one_herald', in: 3 }], agenda: 'sarn',
      outcome: `The one in white thanks you in the proper words, and forgets how they end. His brother has gone outside to saddle both their horses. Late that night something enormous flies over your roof. It takes a long time to pass.`,
      council: { whisperer: ["Your priests will love you for it. And the Queen will come and have a look at us.", "The Queen will understand it, {grace}. She respects people who stand by their faith.", "She respects them. She also writes down their names."] } },
    { id: 'window', label: 'Sell oats to both armies', hint: "The same number of sacks for each. You stay out of the war.",
      effects: [{ grain: -14, scale: true }, { gold: 60, scale: true, sure: true }, { honor: -2 }, { rel: -6, house: 'dravane',
      why: "The horses of her enemies eat your oats." }, { rel: -6, house: 'sarn',
      why: "The Queen's horses eat your oats as well." }], hidden: [{ flag: 'sided', v: 'neither' }],
      outcome: `You sell oats to one army and oats to the other, for the same price. The brothers load their carts side by side in your yard. They are careful not to ask each other anything.`,
      council: { chancellor: ["We'll make good money. And each of them will hear that we sold to the other.", "They'll both be grateful, {grace}. A hungry army doesn't ask where its oats come from.", "The two carts had been loaded side by side. Each brother told his own ruler what he had seen."] } },
  ],
});
// whichever side you took, the other one lost
const left = S => (flag(S, 'sided') === 'dravane' ? ['black', 'white'] : ['white', 'black']);
decision({
  id: 'one_herald', kind: 'chain', outside: true, title: 'Only one of them came back', scene: 'hall', speaker: 'herald', speakerName: S => 'The messenger in ' + left(S)[0], order: 24,
  when: S => !!flag(S, 'sided') && flag(S, 'sided') !== 'neither',
  text: S => `When Queen Seraphine marched against the holy city of Sarn, two brothers came to you, one from each. ` + (flag(S, 'sided') === 'dravane' ? `You helped the Queen.` : `You helped Sarn.`) + ` Today only the one in ${left(S)[0]} has come back.\n"I'm to tell you that we won a battle, thanks to our friends," he says. "I'm to say that it was a great day." Then he doesn't leave. He has a ${left(S)[1]} coat over his arm. "I don't know who to give it to," he says. "There's only me."`,
  options: [
    { id: 'peg', label: 'Hang it up next to yours', hint: 'He can come for it when he is ready.',
      effects: [{ honor: 2 }],
      outcome: `He comes back at midwinter, tries the coat on, and hangs it up again. It's a good coat. There's a patch on one elbow. He sewed it on himself, the last time they were both at home.` },
    { id: 'stay', label: 'Offer him a place with you', hint: 'You could use a man with a loud voice.',
      effects: [{ commons: 2,
      why: "They all know who he is, and they are glad that he isn't on the road any more." }, { gold: -10 }],
      outcome: `He asks what colour he would have to wear. You hadn't thought about it, and Cook finds him something grey. Then it turns out that he can't shout at all. His brother always did the shouting. He used to do the nodding.` },
    { id: 'thank', label: 'Thank him for the news', hint: 'It is all that he was sent for.',
      effects: [{ lords: 2,
      why: "They like it when everything is done in the proper way." }],
      outcome: `He bows and goes out backward, as messengers are taught to. There is a step there. You hear him fall down it, and get up. "After you," he says, to nobody.` },
  ],
});
// if it was she who paid for the stair, she comes to say so
const hers = S => !!S.traitor && S.traitor.seat === 'marshal' && !!(S.traitor.exposed || S.traitor.struck);      // it was for her that he was killed
const sentMen = S => flag(S, 'sided') === 'sarn';                                                                // in the war of the two heralds
const apart = S => !!flag(S, 'dragon_burned') || !!flag(S, 'dragon_scorned');                                    // her dragon burned a town of yours, or you called her a murderer in your own hall
decision({
  id: 'seraphine_visit', kind: 'story', title: 'The Queen offers to marry you', scene: 'drake', speaker: 'dravane', order: 27,
  trigger: S => S.t >= 15 && S.t <= 22 && there(S, 'dravane') && ['peace', 'truce', 'pact'].indexOf(status(S, 'dravane')) >= 0 && !(S.houses.dravane.wed) && !apart(S),
  text: S => (hers(S)
    ? `Queen Seraphine of Dravane has come to you alone. Her dragon is asleep along your castle wall, and the ivy is steaming. "I had your father killed," she says. "I thought that I should say that first. It was him, or a war with four thousand dead, and I can count."\nShe hasn't sat down. "I don't want to do that a second time," says the Queen. "So I could marry you instead."`
    : `Queen Seraphine of Dravane has come to you alone. Her dragon is asleep along your castle wall, and the ivy is steaming. She eats your breakfast like somebody who has been up all night.\n` + (sentMen(S) ? `"You sent soldiers against me," she says. "I'd prefer you beside me. I could marry you.` : `"Shall we skip to the end?" she says. "I could marry you.`) + ` Or we could be friends. Or you say no, and I'll count your towers on my way out." She has the biggest army in the land, and she isn't joking.`),
  options: [
    { id: 'marry', label: 'Marry her', hint: 'You get her army and her dragon. You also get her wars.',
      effects: [{ ally: 'dravane' }, { oath: 'two_crowns' }, { lords: 6,
      why: "Their ruler has married the biggest army in the land." }, { commons: -5,
      why: "A dragon sleeps in their fields now when the Queen comes to visit." }], hidden: [{ flag: 'wed_seraphine' }],
      outcome: S => (hers(S) && home(S) ? `You tell Liora that evening. She doesn't say a word. She walks around the table, picks up the plates, and throws them through the window, one after another. When she comes to yours, she stops, and puts it back in front of you.`
        : `She finishes her egg first. "Good," says Seraphine. "I'll keep my castle, and you'll keep yours, and I'll come when I can." Then she goes outside to tell the dragon. You watch from the window. She seems to be breaking it to him gently.`),
      council: { whisperer: ["Your lords will be proud. But people are afraid of her, and of her dragon.", "People will love it, {grace}. They like nothing better than a royal wedding.", "They had looked forward to music and free beer. What they got was a dragon in their fields."] } },
    { id: 'equals', label: S => (hers(S) ? 'Make peace, and nothing more' : 'Be her friend'), hint: S => (hers(S) ? "It isn't the same as forgiving her." : 'Peace for three years. She has nobody else who would say no to her.'),
      effects: [{ pact: 'dravane', for: 12 }, { rel: 10, house: 'dravane',
      why: "She has plenty of generals, and not one friend." }, { honor: 2 }], hidden: [{ flag: 'seraphine_friend' }],
      outcome: S => (hers(S) ? `You shake hands. Her palms are full of blisters, from leading the dragon around in the cold. She doesn't let go. "Your father turned back on those stairs, to give your man his arm," says the Queen. "They told me that. I think about it."`
        : `You shake hands on it. Her palms are full of blisters, and she sees you looking. "He's cold in the mornings," she says. "I walk him around." It's the only thing she has said all day that she hadn't prepared.`),
      council: { marshal: ["She'll keep her word. I think that nobody has ever offered her that.", "She'll be insulted, {grace}. She came here with an offer of marriage.", "Kings offer her marriage all the time. Nobody had ever wanted only to be her friend."] } },
    { id: 'no', label: S => (hers(S) ? 'Show her where he died' : 'Say no'), hint: S => (hers(S) ? 'That is your answer. She will understand it.' : "You belong to nobody. She isn't used to hearing no."),
      effects: [{ rel: -14, house: 'dravane' }, { dread: 4 }, { lords: 3, why: "You said no to a dragon." }], hidden: [{ flag: 'refused_seraphine' }],
      outcome: S => (hers(S) ? `She stands where he stood, and looks down the stairs, and for once she has nothing clever to say. Afterwards she walks along your castle wall, with one hand on the dragon's neck. Her lips are moving. She is counting your towers.`
        : `She laughs, and it's a nice laugh. On her way out she walks along your whole castle wall, with one hand on the dragon's neck. Her lips are moving. She is counting your towers, and she gets it right.`),
      council: { marshal: ["Your lords will be proud of you. And from now on she'll keep an eye on our towers.", "She'll laugh about it, {grace}, and by supper she'll have forgotten it.", S => (hers(S) ? "She didn't laugh. And she has never forgotten anybody who said no to her." : "She did laugh. But she has never forgotten anybody who said no to her.")] } },
  ],
});
// ------------------------------------------------------------------- one good evening
decision({
  id: 'midsummer', kind: 'story', at: 'harrowdale', title: 'Midsummer night on the bridge', scene: 'farm', speaker: 'petitioner', speakerName: 'A girl with flour on her arms', order: 21, patient: 21, long: true,
  trigger: S => (S.t === 13 || S.t === 17 || S.t === 21) && owns(S, 'harrowdale') && flag(S, 'dragon_burned') !== 'harrowdale' && status(S, 'varkald') !== 'war' && S.t > seen(S, 'pointed_at') && S.t > seen(S, 'judge') + 1,
  text: S => `You came to Harrowdale, your farming valley, to look at a broken drain. But it's midsummer night, and the farmers are dancing on Harrow bridge, under a hundred lanterns. ` + (revealed(S) ? `You look twice. They are only oil lamps. ` : ``) + (flag(S, 'bridge_won') || !status(S, 'varkald') || status(S, 'varkald') === 'vassal'
    ? `The Baron's old toll table is still standing there. Now it has cakes on it.` : `The Baron's men have pushed their toll table aside, and one of them has taken off his boots.`) +
    `\nA girl with flour on her arms takes both your hands, and wants you to dance. She has no idea who you are. "Your father danced here in the year you were born!" shouts an old man. "He was terrible!"`,
  options: [
    { id: 'dance', label: 'Dance with her', hint: "You have your father's feet.",
      effects: [{ commons: 6,
      why: "They'll tell their children that the ruler stepped on their feet." }], hidden: [],
      outcome: `You are terrible. She counts the steps for you, out loud. The fiddler knows three tunes, and when he has played all three he starts again, faster. It's the best evening of your whole reign, and you know it while it's happening.` },
    { id: 'liora', label: 'Look for your sister', hint: 'Liora will be wherever the noise is.', req: S => (home(S) ? null : "Liora isn't here. She would have loved this."),
      effects: [{ commons: 3 }], hidden: [{ inc: 'bond' }],
      outcome: `Liora is judging the vegetables. There's a prize for the ugliest. Only a turnip and a parsnip are left, and people are shouting at each other. "That turnip looks like the Luminary of Sarn," you say. She has to go and lie down behind the cider barrels.` },
    { id: 'watch', label: 'Sit down with the old man', hint: 'He has a bottle, and he knew your father.',
      effects: [{ honor: 2 }, { commons: 2,
      why: "You stayed until the lanterns went out." }], hidden: [],
      outcome: `He tells you who is in love, and who isn't speaking to whom, and whose baby that is. He's wrong about the baby. When it gets dark he nudges you. "You'll want to remember this," he says. "Your father told me that. He was sitting right where you are."` },
  ],
});
// ------------------------------------------------------------------- the Queen, by night
// she comes at night as a friend: not after a word that you broke, not while her army is on its way to you, and not in hatred
const friends = S => { const x = (S.houses && S.houses.dravane) || {}, F = x.flags || {}; return !(S.t - F.faithless < 8) && !F.eye && !(F.demand && F.demand.ans !== 'pay') && (!!flag(S, 'wed_seraphine') || (x.rel || 0) >= -20); };
decision({
  id: 'over_the_north', kind: 'story', title: "There's a dragon on your roof", scene: 'drake', speaker: 'dravane', order: 23, long: true,
  trigger: S => S.t >= 18 && S.t <= 25 && !!chose(S, 'seraphine_visit') && chose(S, 'seraphine_visit') !== 'no' && !apart(S) && S.t >= seen(S, 'seraphine_visit') + 2 && ['peace', 'truce', 'pact', 'ally'].indexOf(status(S, 'dravane')) >= 0 && friends(S),
  text: S => `It's past midnight, and there is a dragon on your roof. ` + (flag(S, 'wed_seraphine') ? `Your wife, Queen Seraphine,` : hers(S) ? `Queen Seraphine, the woman who had your father killed,` : `Queen Seraphine of Dravane`) + ` is standing at the foot of your bed in a thick coat. She is holding out another one to you.` + (flag(S, 'wed_seraphine') ? ` So far you two have had dinner together six times.` : ``) + `\n"He flies out alone at night," she says. "He flies north. I want to know what he looks at." She always knows exactly what she is going to say. This time she has to look for the words. "I don't want to go alone," says the Queen.`,
  options: [
    { id: 'go', label: 'Put on the coat', hint: 'Fly north with her, and see what the dragon sees.',
      effects: [{ rel: 8, house: 'dravane' }], hidden: [{ later: 'dark_rings', in: 0 }],
      outcome: `You climb out of the window in your nightshirt and somebody else's coat. The dragon is warmer than you expected. "Hold on to me," says Seraphine. "Not to him. He thinks it's rude."` },
    { id: 'ask', label: 'Ask her what she is afraid of', hint: 'She never says things like that to anybody.',
      effects: [{ rel: 5, house: 'dravane' }], hidden: [{ flag: 'seraphine_told' }],
      outcome: `"My mother flew him north, the winter that Eskarne froze," she says. "I was ten. I sat on the roof every night for a month. Then he came home without her." She puts your coat down on the bed. "You could leave a window open for me," says the Queen.` },
    { id: 'no', label: 'Send her home', hint: S => (flag(S, 'wed_seraphine') ? "It's the middle of the night, and you have work tomorrow." : "It's the middle of the night. People would talk."),
      effects: [{ rel: -8, house: 'dravane' }, { lords: 3,
      why: "They had been afraid that one night you would fly off with her." }], hidden: [],
      outcome: `She nods, as if you had told her what time it is. You hear the dragon take off, and then you hear the roof tiles fall. A week later she sends you the money for twelve roof tiles. It was exactly twelve.` },
  ],
});
const heard = S => !!(flag(S, 'told_realm') || flag(S, 'crowns_told') || flag(S, 'dravane_knows'));
decision({
  id: 'dark_rings', kind: 'chain', title: 'What the dragon looks at', scene: 'waste', speaker: 'dravane', order: 1, urgent: true, long: true, cause: false,
  text: S => `You are flying north on Queen Seraphine's dragon. Below you there are dark rings in the snow, each a mile wide. In every one a magic fire used to burn. "You'd think it would be warmest there," the Queen shouts. "It's the coldest place of all."` + (revealed(S) ? ` You know why. That warmth was only ever borrowed.` : ``) +
    `\nThen the dragon tips one wing, and you see what he always looks at. It's a line of people, walking north, barefoot. You can't see the end of it. But you can see where it begins: in your kingdom.`,
  options: [
    { id: 'low', label: 'Fly lower', hint: "You want to see their faces. The dragon doesn't.",
      effects: [{ do: 'ready', k: 'walls', n: 4 }], hidden: [{ flag: 'saw_the_line' }],
      outcome: `You see a woman carrying a cradle, two judges, a boy with a kite. Not one of them looks up. Seraphine is counting under her breath, as she always does. At six hundred she stops counting. The line goes on.` },
    { id: 'her', label: 'Watch the Queen', hint: 'She has gone very quiet.',
      effects: [{ rel: 8, house: 'dravane',
      why: "You held her hand, and never told anybody." }], hidden: [{ flag: 'seraphine_close' }, { flag: 'saw_the_line' }],
      outcome: `"My mother flew him north when I was ten," she says. "He came home without her." She isn't counting them. She is looking for one face. You put your hand on hers. Neither of you ever mentions it, not even at breakfast.` },
    { id: 'why', label: S => (!revealed(S) ? "Ask her why it's so cold there" : heard(S) ? 'Make her look at them' : 'Tell her what the fires do'), hint: S => (!revealed(S) ? 'She has measured everything else in the world.' : heard(S) ? 'She has heard the truth. She has never had to see it.' : 'They take their warmth from people like these. She has three fires.'),
      effects: [{ rel: 5, house: 'dravane' }, { honor: 4 }], hidden: [{ flag: 'seraphine_close' }, { flag: 'saw_the_line' }, { flag: 'dravane_knows', if: revealed }],
      outcome: S => (!revealed(S) ? `"I don't know," shouts Seraphine. You have never heard her say that before. Neither has she. "I've measured all of them. Every ring is exactly one mile." She flies around it once more, to be sure.`
        : (heard(S) ? `She had believed you, the way people believe a map. Now she says nothing for a long time.` : `You have to shout it, because of the wind, and she makes you say it twice.`) + ` Then she turns the dragon around, slowly. Something is trembling, and it may be him. "I've got three of those," says the Queen. "I had all of them lit for my coronation."`) },
  ],
});
decision({
  id: 'open_window', kind: 'story', title: 'The Queen has worked it out', scene: 'window', speaker: 'dravane', order: 23, long: true,
  trigger: S => S.t >= 23 && S.t <= 27 && !apart(S) && (!!flag(S, 'seraphine_close') || !!flag(S, 'wed_seraphine') || !!flag(S, 'seraphine_told')) && S.t >= seen(S, 'over_the_north') + 2 && ['peace', 'truce', 'pact', 'ally'].indexOf(status(S, 'dravane')) >= 0 && friends(S),
  text: S => `Queen Seraphine is sitting in your window again, with her boots in her hand. ` + (flag(S, 'wed_seraphine') ? `She rules her kingdom and you rule yours, and about once a month there is a dragon on your roof.` : `She comes about once a month now. Your guards have stopped reporting it.`) + `\n"I've worked it out," she says. "I am happy on about thirty days a year, and you are in most of them." ` +
    (hers(S) ? `Her face is red. "I know that I had your father killed. I put that on the other side of the sum. It still comes out the same." ` : `You have seen her being charming, and it looks nothing like this. `) + `"I don't know what one does about that," says the Queen.`,
  options: [
    { id: 'stay', label: 'Ask her to stay', hint: 'Your lords will complain. Let them.',
      effects: [{ rel: 12, house: 'dravane' }, { lords: -4,
      why: "They would have liked to be asked, before a foreign queen moved in with her dragon." }, { commons: 3 }], hidden: [{ flag: 'seraphine_close' }, { flag: 'her_boots' }],
      outcome: S => `She thinks about it as if it were a treaty. Then she puts her boots under your chair, side by side. They stay there for months. The dragon sleeps along the north wall` + (flag(S, 'dragon_used') || flag(S, 'dragon_burned') ? `, and people go the long way round.` : `, and people begin to dry their washing on him.`) },
    { id: 'forty', label: 'Tell her that it was forty', hint: 'You have been counting too.',
      effects: [{ rel: 12, house: 'dravane' }], hidden: [{ flag: 'seraphine_close' }, { flag: 'her_boots' }],
      outcome: `"Thirty-eight," says Seraphine at once. "Two of those were funerals." Then she hears what you said. "You counted," she says. At first light she leaves through the window in her stockings. She has forgotten her boots. She is back for them by Thursday.` },
    { id: 'cant', label: "Tell her that you can't", hint: "You don't know if you'll still be alive next winter.",
      effects: [{ rel: -3, house: 'dravane' }, { lords: 3,
      why: "They had been afraid that the next ruler would have a dragon for an uncle." }], hidden: [{ unflag: 'seraphine_close' }],
      outcome: `She puts on her boots and ties them very carefully. "It was only a sum," says Seraphine. The dragon doesn't want to leave. You can hear her out on the roof, telling him that it's all right.` },
  ],
});
// ------------------------------------------------------------------- a bad year for tolls
const fell = S => chose(S, 'osgar_crack') === 'shut';        // his old bridge broke under his own soldiers
decision({
  id: 'ulric_no_toll', kind: 'story', title: 'The Baron lets them cross', scene: 'field', speaker: 'varkald', order: 25,
  trigger: S => S.t >= 24 && S.t <= 27 && ['war', null].indexOf(status(S, 'varkald')) < 0 && !flag(S, 'ulric_dead') && !flag(S, 'ulric_jailed') && !(fell(S) && S.t - seen(S, 'osgar_crack') < 4),
  text: S => `Baron Ulric, your neighbour, has come without his horn and his riders. "Nobody goes north any more over my bridge,` + (owns(S, 'tollgate') ? ` the one you left me,` : (S.prov.tollgate || { owner: 'varkald' }).owner !== 'varkald' ? ` the one I still have,` : fell(S) ? ` the new one,` : ``) + `" he says. "But two thousand have come south since the harvest, with their beds on their backs, running from that mist. I say 'fourpence', and they only look at me."\nAll his life he has made people pay to cross. "I've let them over for nothing," he says. "My grandfather never did that once."`,
  options: [
    { id: 'run', label: 'Let him look after the road', hint: 'He can feed them and find them beds. You pay for the soup.',
      effects: [{ rel: 14, house: 'varkald', why: "You have trusted him with something." }, { commons: 6, why: "Everybody has somebody on that road." }, { grain: -10 }, { do: 'ready', k: 'folk', n: 5 }], hidden: [],
      outcome: `Soon there is soup at every bridge, and straw, and a lantern. He runs it the way he ran the tolls, to the minute, shouting. He writes a receipt for every single one of them. "So that they can prove they got this far," says Baron Ulric.`,
      council: { chancellor: ["He'll do it well, {grace}. He has looked after that road all his life.", "He'll start to take money again as soon as nobody is looking. He can't help it.", "He had tried that already. They had only looked at him, and he couldn't do it."] } },
    { id: 'want', label: 'Ask him what he wants', hint: "He has stopped talking. That isn't like him.",
      effects: [{ rel: 10, house: 'varkald' }, { honor: 2 }], hidden: [],
      outcome: `"I want somebody to tell me that it's a bad year for tolls." It's a bad year for tolls, you tell him. "That's what I said to my wife," says the Baron, and blows his nose. They can hear it out in the yard. The guards stand to attention.` },
    { id: 'bar', label: 'Tell him to make them pay', hint: 'You need the money, and so does he. They have nothing.',
      effects: [{ gold: 50, scale: true }, { commons: -6,
      why: "They had nothing but their beds, and you sent them a bill." }, { rel: -4, house: 'varkald',
      why: "He did it for you, and he is ashamed of it." }], hidden: [],
      outcome: `He does it for a week. Then he writes to you. It's the only letter you ever get from him that isn't about himself. He had held out his hand for the money, he writes, and a small boy had shaken it.`,
      council: { whisperer: ["We'll get our money. And people will talk about it for years.", "They'll pay, {grace}, and think no more of it. Everybody pays at a bridge.", "They had lost everything else. What you took from them were the last coins they had."] } },
  ],
});
// three days, for a man who has never asked for one. Somebody may have been to Drakespire for you already, and seen the box (the inquiry marshal_good)
const foundLetters = S => !!flag(S, 'inq_marshal_good_gone') || (S.clues || []).some(x => x.id === 'inq_m_good_go');
decision({
  id: 'three_days', kind: 'story', outside: true, title: "Your marshal's daughter", scene: 'field', speaker: 'marshal', order: 29, long: true,
  trigger: S => S.t >= 13 && S.t <= 18 && who(S, 'marshal') === 'brannoch' && !!S.traitor && S.traitor.seat !== 'marshal' && there(S, 'dravane') && status(S, 'dravane') !== 'war' && !flag(S, 'wed_seraphine'),
  text: `Sir Brannoch, your marshal, has never asked for a day off in his life. Now he wants three, and he is bad at asking. When his daughter Wenna was eight, Queen Seraphine's family took her as a hostage. On Thursday she will be twenty.\nHe has written to her three times a month, and he has never had an answer. "I thought that I'd take this one up myself," he says. "Only as far as the gate. They can't lose it if I'm standing there."`,
  options: [
    { id: 'go', label: 'Go with him', hint: "You don't have to tell them who you are.",
      effects: [{ loyalty: 14, seat: 'marshal' }, { lords: -3,
      why: "For three days nobody could tell them where you were." }], hidden: [{ flag: 'wenna', v: 'seen' }],
      outcome: `He stands at the gate for an hour, with his hat in his hand. Then a window opens, high up. "You got fat!" somebody shouts down. He can't answer. He holds out his hand, flat, to show how tall she used to be. Then he raises it.`,
      council: { whisperer: ["He'll never forget it. Your lords will ask where you were.", "They'll recognise you at that gate, {grace}, and then they'll have two hostages.", "Nobody looked at you. Everybody at that gate was looking at the old man."] } },
    { id: 'ask', label: 'Buy her freedom', hint: "The Queen doesn't give things away. She sells them.",
      effects: [{ gold: -70, scale: true }, { loyalty: 18, seat: 'marshal' }, { honor: 3 }], hidden: [{ flag: 'wenna', v: 'home' }],
      outcome: `Wenna comes home with a bill for twelve years of meals. They stand in the yard, and neither knows what to do with their arms. "They told me that you never wrote," she says. Her bag is full of his letters. She broke open the box on her way out.`,
      council: { chancellor: ["She'll sell, if the price is right. He'll never forget that you asked.", "She'll never let that girl go, {grace}. A hostage is worth more than money.", "The bill had been ready for years. The Queen had wondered why nobody asked for it."] } },
    { id: 'let', label: 'Give him his three days', hint: S => (foundLetters(S) ? 'You know that she never got his letters. Tell him first.' : 'You can do without him. He would go alone.'),
      effects: [{ loyalty: 6, seat: 'marshal' }], hidden: [{ flag: 'wenna', v: 'asked' }],
      outcome: S => (foundLetters(S) ? `You tell him that his letters are in a box, and that Wenna never got one. He thanks you, and goes anyway. After five days he is back. The gate stayed shut. Next morning he tells a young soldier that he's doing very well. He has never said that before.`
        : `He is gone for five days. The gate stayed shut, he says, and he says it only once. Next morning you hear him tell a young soldier that he's doing very well. Nobody has ever heard him say that before.`),
      council: { whisperer: ["He'll go. I don't think that they will let him see her.", "They'll let him see her, {grace}. Nobody could say no to a face like that.", "He had written four hundred letters to that house, and nobody had ever answered one."] } },
  ],
});

// ------------------------------------------------------------------- raised by the map
decision({
  id: 'hearth_taken', kind: 'story', title: 'A second magic fire', scene: 'hearth', speaker: 'warden', fired: 'engine', urgent: true, order: 5,
  text: S => (revealed(S)
    ? `You have conquered {p}, and there is a magic fire there too. You know now what these fires do: they take their warmth from whoever is coldest, and those people die.\n{warden}, who tends your own, has stopped on the stairs. You take off your gloves without thinking, and the flames lean toward you. An old man stands in front of them with a shovel. It's his fire. He wants to know what you will do with it.`
    : `You have conquered {p}, and under the town your men have found a second magic fire. {warden}, who tends your own, kneels down and holds out a hand, as if it were a dog that has lost its owner. After a while the flames lean over.\n"It's been well fed," says {warden}. An old man is standing in front of it with a shovel. It's his fire. He wants to know what you will do with it.`),
  options: [
    { id: 'claim', label: 'Make it yours', hint: "More Ember, every season. It was theirs for three hundred years.",
      effects: [{ keepers: 5 }, { rel: -8, house: 'hollin',
      why: "They had hoped that there would be one fire less in the world." }, { do: 'hearth', p: 'ctx', k: 'bind' }], hidden: [], agenda: 'sarn',
      outcome: `The old man has to hand you his shovel. That night you lie in your own bed, sixty miles away, and you can feel the new fire in the soles of your feet. It's like a second heart that beats a little too late.`,
      council: { whisperer: ["Your priests will sing. And the forest people will never understand it.", "Somebody has to own it, {grace}. Nobody will mind that it's you.", "The people of Hollin had hoped that you would put it out. They put out their own long ago."] } },
    { id: 'leave', label: 'Leave it to the town', hint: 'They are terrified that you have come to take it.',
      effects: [{ unrest: -10, p: 'ctx' }, { honor: 3 }, { do: 'hearth', p: 'ctx', k: 'leave' }], hidden: [],
      outcome: `The old man lowers his shovel. All this time he has been ready to fight your whole army for it. Then he asks if you would like a cup of tea, in that case.`,
      council: { marshal: ["They'll calm down, {grace}. That fire is the only thing that they're afraid for.", "They'll take it for weakness. Before the year is over they'll try to throw us out.", "They had never wanted to fight us. They only wanted to keep their fire."] } },
    { id: 'out', label: 'Put it out', hint: "The forest people of Hollin put out theirs long ago. Nobody else ever has.",
      effects: [{ keepers: -8 }, { do: 'hearth', p: 'ctx', k: 'quench', why: "For Sarn every fire is holy. Hollin put out its own long ago." }], hidden: [{ flag: 'put_one_out' }],
      outcome: S => (revealed(S)
        ? `Nobody wants to throw the first bucket, so you do it. It takes until dark, and half the town helps. When the fire is out, they stand there in the wet and look at one another. It's as if a noise had stopped that had been going on for years.`
        : `It doesn't want to go out. It takes all day and four hundred buckets. Somebody says that it's crying, and somebody else tells him to shut up. {warden} rides home at the very back, and doesn't speak to you for a month.`),
      council: { warden: ["The priests will never forgive you, child. And nor will he, with his shovel.", "The priests will cry for a week, child. Then they'll forget it.", "For them it wasn't a fire that you put out. It was somebody they prayed to."] } },
  ],
});
decision({
  id: 'grey_swallows', kind: 'story', title: 'They brought their front doors', scene: 'waste', speaker: 'herald', speakerName: 'A messenger from the road', fired: 'engine', urgent: true, order: 5,
  text: (S, c) => `The Grey, the dead mist from the north, has swallowed {p}` + whose(c) + `. Two thousand people got out alive. They have walked for two weeks, and now they are on the road to your gate.\nEvery family is carrying its front door, and nothing else. Your messenger asked why. It was all that they'd had between themselves and the mist, they said. Now they ask if you have somewhere to hang them.`,
  options: [
    { id: 'open', label: 'Let all of them in', hint: 'Two thousand more people to feed.',
      effects: [{ pop: 2, p: 'seat' }, { grain: -16 }, { commons: 5 }, { rel: 8, house: 'ctx',
      why: "They were their own people, and you took them in." }], hidden: [{ flag: 'doors_in' }],
      outcome: `They hang up their doors wherever you give them a place to sleep: in the stables, in the storehouses, all along the inside of the south wall. There's nothing behind them but stone. People begin to knock on them as they go past.`,
      council: { chancellor: ["We'll have to feed them for a long time. But nobody will forget that you opened the gate.", "They'll walk on tomorrow, {grace}. Nobody stays where he has nothing.", "They didn't have nothing. They had hung up their front doors."] } },
    { id: 'work', label: 'Take only those who can work', hint: 'You have walls to build. The old and the sick stay outside.',
      effects: [{ manpower: 2 }, { pop: 1, p: 'seat' }, { honor: -5 }], hidden: [],
      outcome: `Your sergeant goes down the line and feels their arms. He counts a thousand and three. The others pick up the doors and walk on. They are mostly old people and children, and now it takes two of them to carry one.`,
      council: { marshal: ["We'll get good workers. And everybody will have watched us feel their arms.", "The strong ones will be glad, {grace}. A bed and work is what they walked for.", "They weren't glad. The others were their parents and their children."] } },
    { id: 'close', label: 'Close the road to them', hint: "You don't know what is walking behind them.",
      effects: [{ dread: 5 }, { honor: -7 }, { rel: -10, house: 'ctx',
      why: "They were their own people, and you shut the road." }], hidden: [{ flag: 'road_closed' }],
      outcome: `In the morning they are gone. They have left the doors behind. Somebody has stood them all up, side by side, across the whole road, and shut them.`,
      council: { whisperer: ["They'll go away, {grace}. But we won't forget that they were here.", "They'll camp outside the gate until you open it. They have nowhere else to go.", "They had seen closed gates before. They knew what one looks like when nobody is going to open it."] } },
  ],
});
decision({
  id: 'road_people', kind: 'story', title: 'Nobody in her street is sick', scene: 'village', speaker: 'petitioner', speakerName: 'Peg Tanner, who used to keep an inn', order: 28,
  trigger: S => (chose(S, 'grey_swallows') === 'open' || chose(S, 'grey_swallows') === 'work') && S.t >= seen(S, 'grey_swallows') + 4 && S.t >= seen(S, 'warm_house') + 2 && S.t <= 30 && !(chose(S, 'thessaly_breaks') === 'stair' && S.t < seen(S, 'thessaly_breaks') + 2),
  text: S => `Peg Tanner is one of those who fled from the Grey with their front doors on their backs. She has noticed something strange. All over your kingdom people are catching the red sleep, and never wake up. In her street nobody has caught it.\n` + (chose(S, 'jubilee_2') === 'wake' ? `"You told everybody to keep together, {grace}, for one night," she says. "We do it every night, six to a bed, and somebody always sits up. At home it was always the ones who were alone." ` :
    `"We sleep six to a bed," she says, "and somebody always sits up. At home it was always the ones who were alone. We worked that out too late." `) +
    (chose(S, 'jubilee_2') === 'wake' ? `` : revealed(S) && (flag(S, 'told_realm') || flag(S, 'crowns_told')) ? `"You'd know why, {grace}," she adds.` : `She'd have told you, but nobody asked.`),
  options: [
    { id: 'teach', label: 'Have her tell everyone', hint: "It might save lives. Your priests say that only fire can.",
      effects: [{ commons: 6 }, { unrest: -4, p: 'all' }, { keepers: -4,
      why: "If an innkeeper can do it, people don't need a priest." }, { grey: -4 }], hidden: [{ flag: 'doors_taught' }],
      outcome: `She goes from town to town with a boy and a door. She stands the door up in the market square and tells people what it was for. That winter they sleep five to a bed, all over your kingdom. Nine months later there are a surprising number of babies.`,
      council: { whisperer: ["People will listen to her. The priests won't like it at all.", "Nobody will believe an innkeeper, {grace}. They'll go on asking the priests.", "Peg Tanner didn't ask them to believe anything. She only told them to count."] } },
    { id: 'inn', label: 'Give her an inn', hint: 'There is an empty one on the north road.',
      effects: [{ gold: -30, scale: true }, { grant: 'market', p: 'seat', if: S => !marketFull(S), why: 'Around a good inn there is soon a market.' }, { unrest: -6, p: 'seat', if: S => !!marketFull(S), why: 'People come there when they are afraid at night.' }, { commons: 3,
      why: "In her house somebody always sits up with you." }], hidden: [{ flag: 'doors_inn' }],
      outcome: `She hangs her own front door on it. It doesn't fit. There is a gap at the top, and on a dark night you can see the lamplight through it from a mile away. She won't let anybody mend it.`,
      council: { chancellor: ["It will be a good inn. People will walk a few miles further to sleep there.", "That inn has ruined three owners, {grace}. We'll never see that money again.", "The other three had been asleep by ten. In her house there is always somebody awake."] } },
  ],
});
// Four crowns, one after another (js/engine/season.js raises this when the land you hold makes you more): each has its own page.
const CROWNS = {
  1: {
    title: 'You have earned a bigger crown',
    text: `You own so much land now that your old crown isn't grand enough any more. The crownsmith has made you a new one, with two bands of gold. "The Crown of the March," he says. "I haven't made one of those since your grandfather."\nIt's heavier than the old one, by about a loaf of bread. Outside, people have begun to ring the bells. Everybody has heard about it, and everybody wants to see it first.`,
    street: ['Go out into the street', 'People have been waiting there for hours.', [{ commons: 7 }, { gold: -30, scale: true }],
      `Somebody gives you a baby to hold, and somebody else gives you a sausage. For about an hour you are nobody special, only a person in a nice hat.`],
    lords: ['Give a dinner for your lords', 'They want to know what it means for them.', [{ lords: 7 }, { gold: -30, scale: true }],
      `There are seven courses. At some point each of them takes you aside, to tell you that he always believed in you. By the time the fish comes, you have started to count.`],
    plain: ['Pass it around the hall', 'Even the servants may hold it.', [{ commons: 4, why: 'Hundreds of people can say now that they have held the crown.' }, { lords: -2, why: 'They had to wait until the kitchen maids were done with it.' }],
      `It goes from hand to hand down the tables, and out through the kitchen. An hour later it comes back through another door, with a thumbprint on it, in butter. Everybody agrees that it's heavier than you'd think.`],
    box: ['Put it away, without a party', 'It costs you nothing, and you go on wearing your old one.', [{ honor: 4 }],
      `You come down to breakfast in the old one. Nobody says a word. Around the middle of the morning you notice that everybody is standing up very straight.`],
  },
  2: {
    title: 'The Crown of the North',
    text: `Hardly anybody in the north owns more land than you do now, and so there is a new crown. The crownsmith had to send abroad for the gold. "The Crown of the North," he says, and has to stop and blow his nose.\nHe has made it a finger too wide. "They always grow into it," he says. Down in the street people are standing in the dark with lanterns. They want to see you in it.`,
    street: ['Walk through the town with them', 'With lanterns, down to the river and back.', [{ commons: 7 }, { gold: -30, scale: true }],
      `The crown slips down over your ears with every step. You have to push it up again and again. By the time you reach the bridge, all the children are doing it too, with their hats.`],
    lords: ['Have your lords walk behind you', 'They will fight over who goes first.', [{ lords: 7 }, { gold: -30, scale: true }],
      `It takes them a whole morning to agree on who may walk third. Lord Garrick has hired a cloak that he can't afford to buy, and the price is still pinned to the back of it. Nobody tells him.`],
    plain: ['Let a child try it on', 'The smallest one in the street.', [{ commons: 4 }, { lords: -2, why: 'They had hoped to be the first who were allowed to touch it.' }],
      `It goes straight over her head and lands on her shoulders. From inside she says that it's dark in here. That gets the loudest cheer of the night. She'll still be telling people about it when she is ninety.`],
    box: ['Send the gold back', 'Wear the old one, with a ribbon on it.', [{ honor: 4 }, { gold: 20, scale: true }],
      `He takes the crown away, and comes back with a bag of money and a blue ribbon. He has sewn the ribbon himself. He would be grateful, he says, if you didn't mention that to the other goldsmiths.`],
  },
  3: {
    title: 'The Great Crown',
    text: `It takes two men to carry your new crown into the room. No ruler in living memory has owned so much land, and this is what you get for it: the Great Crown. The crownsmith has padded the inside, because the last one who wore it had headaches.\nHe has made every crown you own, and he always used to chat while he measured your head. Today he doesn't look you in the face once. He is afraid of you.`,
    street: ['Go out on the balcony', "It's too heavy to wear on the stairs.", [{ commons: 7 }, { gold: -30, scale: true }],
      `There is wine in the town fountain today. From up here you can see everybody, and you can't make out a single face. They cheer when you lift your hand. You do it again, to see if it works. They cheer again.`],
    lords: ['Make your lords kneel', 'All of them, in a row. People will hear about it.', [{ lords: 4 }, { dread: 4 }],
      `They go down in one smooth row. They must have practised it. Nobody has told them when they may get up again, and you're thinking about something else. Lord Farrant's knee gives way first. Later they talk about it as if it had been a battle.`],
    plain: ['Ask him how his wife is', 'She was sick. He used to tell you about her.', [{ honor: 4 }, { commons: 2, why: 'His wife tells it to everybody who comes into the shop.' }],
      `It takes him a while to begin, and then he talks for an hour. She's out of bed again. She wants to know if you are eating enough. When he has gone, you notice that you still have the crown on. You had forgotten it.`],
    box: ['Take the padding out', 'You want to know what it really weighs.', [{ honor: 3 }, { lords: -2, why: "They don't like to hear that a crown can hurt." }],
      `You wear it like that for one evening. By the time the soup is finished, you understand about the headaches. The padding goes back in. But first you have the crown weighed, and you write the number down, for whoever wears it next.`],
  },
  4: {
    title: 'A crown shaped like fire',
    text: `A hundred years ago there were emperors, who ruled the whole land, and they wore a crown like this one. Now you own as much as they did. The crownsmith has made it again, from an old drawing. It's made of gold, and it's shaped like flames.\n"The Auric Crown," he whispers, and puts it on your head. It's warm. He swears that he hasn't had it anywhere near a fire.`,
    street: ['Show it to your people', 'Some of them have walked for a week to see it.', [{ commons: 7 }, { gold: -30, scale: true }],
      `They go quiet when they see it. An old man takes off his hat, and then his wife's. They have heard stories about this crown all their lives, and in the stories it was smaller. It takes a long time before anybody remembers to cheer.`],
    lords: ['Write to the other rulers', 'To everyone who still has a crown of their own.', [{ lords: 7 }, { gold: -30, scale: true }],
      `Their answers come back faster than a horse should be able to run. All of them are delighted for you. And in the last line each of them asks you the same question, in different words: am I next?`],
    plain: ['Ask to see the old drawing', "You'd like to know who wore it last.", [{ honor: 3 }, { keepers: 3, why: 'They have the same drawing in their oldest book, and nobody had ever asked to see it.' }],
      `The crown in the drawing looks just like yours. Under it somebody has drawn the last ruler who wore it, from behind, standing in front of a great light. There is no face. "I thought that they had run out of time," says the crownsmith.`],
    box: ['Shut it in a cupboard', "It's warm, and it shouldn't be.", [{ honor: 4 }],
      `You put it behind your winter boots and shut the door. In the middle of the night you get up and lay your hand on the outside of the cupboard. Then you go back to bed. You don't tell anyone that the wood was warm.`],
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
  id: 'patron_knife', kind: 'story', outside: true, title: 'The killer in your pantry', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Cook', order: 24,
  trigger: S => later(S) && !!flag(S, 'patron_named') && ['ally', 'vassal', 'pact'].indexOf(status(S, patronOf(S))) < 0 && flag(S, 'sided') !== patronOf(S) && !(patronOf(S) === 'merrow' && (S.court || []).some(c => c.id === 'bank_call')), setup: S => ({ h: patronOf(S) }),
  text: S => `Cook has found a man in the pantry with a knife and a list. ` + (home(S) ? `You, your sister and the dog are on it.` : `You and the dog are on it.`) + ` {h} attacked you at the Feast, and they have sent this man to finish the job.\nOn Wednesday you came for bread in the dark, and he handed it to you. "I had the knife in my other hand," he says. "You said thank you." They have his little boy. He gets him back when you're dead.`,
  options: [
    { id: 'boy', label: 'Bring his son home', hint: 'Six riders, and a lot of money.',
      effects: [{ gold: -60, scale: true }, { rel: -8, house: 'ctx' }, { honor: 3 }], hidden: [{ flag: 'pantry_man' }],
      outcome: `Your riders bring him back asleep, across a saddle. He is about seven. His father can't say a word. The next morning he is in your kitchen, chopping onions, with the boy on a stool beside him. Cook says that he's very good with a knife.`,
      council: { marshal: ["They'll get him out. And {h} will know who did it.", "They won't find him, {grace}. I'm afraid that boy has been dead for weeks.", "They had needed him alive. Without the boy his father wouldn't have done anything for them."] } },
    { id: 'more', label: 'Pay him to go back', hint: 'With a new list. This time you choose the names.',
      effects: [{ gold: -55, scale: true }, { power: -2, house: 'ctx' }, { honor: -5 }], hidden: [{ flag: 'sent_him_back' }],
      outcome: `He reads the new list, nods, and asks if he could have it in writing. A month later two captains and a quartermaster of {h} are dead, and he has his son back. He sends you the old list. He has crossed out the dog.`,
      council: { whisperer: ["He'll do it, {grace}. He's good at it, and he hates them more than we do.", "He'll run to them with your list, and we'll never see him again.", "They had taken his boy. You had only offered him money."] } },
    { id: 'hang', label: 'Hang him over the gate', hint: 'So that they can see it. They still have his son.',
      effects: [{ dread: 7 }, { rel: -8, house: 'ctx' }, { lords: 3,
      why: "They can sleep again, now that somebody has been hanged for it." }], hidden: [{ flag: 'small_cap' }],
      outcome: `At midwinter a parcel arrives for you, with best wishes and no name. There is a cap in it, made of blue wool. It would fit a boy of about seven.`,
      council: { marshal: ["They'll see that we aren't afraid. I don't like to think about the boy.", "They'll let the boy go, {grace}. They don't need him any more.", "If they let him go, he could tell people where he had been."] } },
    { id: 'dead', label: 'Pretend to be dead', hint: 'He goes home and says that he did it. Then he gets his son.',
      effects: [{ commons: -4,
      why: "They had cried for you in the street, and you were sitting behind the flour." }, { lords: -3,
      why: "They have to give back what they had already shared out." }, { honor: 3 }], hidden: [{ flag: 'pantry_man' }],
      outcome: `He rides south with your ring in a handkerchief. For three days you hide in the pantry, and hear what people say about you now that you're dead. Some of it is nice. On Friday he is at the kitchen door with your ring, and his boy on his shoulders.`,
      council: { whisperer: ["It will work, for a few days. Some people won't forgive you for their tears.", "Nobody will mind, {grace}. They'll be much too happy that you're alive.", "Nobody likes to find out that they have been fooled, not even by good news."] } },
  ],
});
decision({
  id: 'patron_draft', kind: 'story', title: 'Somebody has stolen your proof', scene: 'council', speaker: 'chancellor', order: 24,
  trigger: S => later(S) && !!flag(S, 'patron_held') && status(S, patronOf(S)) !== 'ally' && !(flag(S, 'dragon_scorned') && patronOf(S) === 'dravane'), setup: S => ({ h: patronOf(S) }),
  text: S => `Your father's murderer didn't act alone. {h} was behind it. You have a signed confession that says so, and they pay you every year to keep it to yourself` + (status(S, patronOf(S)) === 'war' ? `, war or no war` : ``) + `. This year no money has come.\n{chancellor}, your chancellor, has opened the box with the confession in it. It's full of blank sheets, cut to the right size. One of your clerks has been missing for a week, the nice one, who remembered everybody's birthday.`,
  options: [
    { id: 'bluff', label: 'Pretend that you still have it', hint: "They can't be sure that he took everything.",
      effects: [{ gold: 60, scale: true }, { dread: 3 }, { honor: -3 }, { rel: -6, house: 'ctx' }], hidden: [{ flag: 'bluffed_patron' }],
      outcome: `You write to them, and quote a whole page from memory. Two weeks later the money is there, without a single word. Somebody over there isn't sleeping well.`,
      council: { chancellor: ["They'll pay, {grace}. They can't be sure that there isn't a copy.", "They'll laugh at us. By now those papers are lying on their own table.", "The thief had sworn that there was no copy. But nobody trusts the word of a thief."] } },
    { id: 'tell', label: 'Tell everybody now', hint: "You'll have to explain why you didn't tell them before.",
      effects: [{ honor: 3 }, { commons: -4 }, { lords: -4,
      why: "They had been in that hall at the Feast, and you had never told them." }, { rel: -16, house: 'ctx' }], hidden: [{ flag: 'patron_named' }],
      outcome: `The people in the square listen to all of it. Then a man near the front puts up his hand. "How much did they pay you?" he asks. You tell him. You can see him working out if that was a good price for your father.`,
      council: { whisperer: ["They'll believe you. Then they'll ask you why you waited.", "Everybody will be on your side, {grace}. They can only be angry with {h}.", "You had been paid for it. It didn't take them long to work that out."] } },
    { id: 'let', label: 'Let it go', hint: 'You never liked taking that money.',
      effects: [{ rel: 8, house: 'ctx' }], hidden: [],
      outcome: `That summer a card comes for your birthday. There's no name on it, but you know that beautiful handwriting. It wrote to you after the Feast, too. You keep the card. You couldn't say why.`,
      council: { chancellor: ["They'll be relieved, {grace}. They may even be polite to you.", "They'll take us for weak, {grace}, and next time they'll send more than a clerk.", "They had only ever wanted one thing from you, and that was silence."] } },
  ],
});
decision({
  id: 'patron_smile', kind: 'story', title: 'They think that you are afraid', scene: 'hall', speaker: 'herald', speakerName: 'A very polite messenger', order: 24,
  trigger: S => later(S) && !!flag(S, 'patron_hidden') && status(S, patronOf(S)) !== 'war', setup: S => ({ h: patronOf(S) }),
  text: `{h} had your father killed. After the Feast you pretended to believe that they knew nothing about it. They have not forgotten how polite you were.\nNow they have sent a very polite man of their own. They would like two villages on your side of the border, and a little money every year. "Only a small thing," he says. He has brought a pen. He has already filled in the date.`,
  options: [
    { id: 'sign', label: 'Sign it', hint: "Two villages and a little money. And then there is peace, for now.",
      effects: [{ gold: -70, scale: true }, { rel: 14, house: 'ctx' }, { lords: -8,
      why: "If you can give away one lord's villages, you can give away theirs." }], hidden: [{ flag: 'signed_again' }],
      outcome: S => `He dries the ink for you. "So much simpler," says the polite man. ` + (chose(S, 'feast_paid') ? `On his way out he stops to look at the high table, where you counted out the gold for them that night. Somebody has told him about it.` : `On his way out he stops to look at the floor of the hall, and is careful where he walks. Somebody has told him where the dead were lying.`),
      council: { chancellor: ["It will be quiet for a while. Your lords won't be able to look at you.", "Your lords will be glad of it, {grace}. It's a small price to be left alone.", "The two villages had belonged to one of your lords, and nobody had asked him."] } },
    { id: 'floor', label: 'Show him where they died', hint: S => (chose(S, 'feast_won') ? 'Forty-one people. You remember every place.' : 'You remember every place where somebody was lying.'), req: S => (chose(S, 'feast_paid') ? 'Nobody was killed. You paid, so that nobody would be.' : null),
      effects: [{ honor: 6 }, { commons: 5,
      why: "It's the first time that anybody has said those names out loud." }, { rel: -18, house: 'ctx' }], hidden: [{ flag: 'patron_named' }],
      outcome: `You walk him slowly around the hall. You stop at every place, and tell him who was lying there and what they were wearing. At the end his face is as white as his letter. You put it back in his pocket for him, and do up the button.`,
      council: { whisperer: ["He'll remember it all his life. The people who sent him will hate you for it.", "He'll only yawn, {grace}. A man like that has seen much worse.", "He had only ever seen it as a number. He hadn't known that they had names."] } },
    { id: 'pen', label: 'Keep the pen, and say nothing', hint: 'Let them wonder what that means.',
      effects: [{ dread: 4 }, { rel: -8, house: 'ctx' }, { lords: 3,
      why: "He came with a pen and went home without one." }], hidden: [],
      outcome: `It's an excellent pen. He has to wait until his horse is ready. While he waits, you use it to sign two death sentences, for other people. He watches you do it.`,
      council: { whisperer: ["They won't know what to think of it, and that will worry them.", "They'll take it for a yes, {grace}, and send their men to the villages.", "The polite man had watched what you signed with it."] } },
  ],
});

// ------------------------------------------------------------------- after the turn
decision({
  id: 'luminary_answer', kind: 'story', outside: true, title: 'The holy man has always known', scene: 'shrine', speaker: 'sarn', order: 18, long: true,
  trigger: S => revealed(S) && !!chose(S, 'what_now') && S.t >= seen(S, 'what_now') + 2 && S.t <= 27 && there(S, 'sarn') && status(S, 'sarn') !== 'war',
  text: S => `The Luminary of Sarn, who heals the sick with his holy fire, has come to you on foot. He is past seventy. ` + ({ burned: `You had the Queen's dragon burn one of his towns. He has forgiven you, he says. `, sacked: `Your soldiers plundered one of his towns. He has forgiven you, he says. ` }[harmed(S, 'sarn')] || ``) + `You know now that the fires kill people. He has always known.\n"Of course it eats," he says. "Everything holy eats. But if we built one great fire, everybody could feed it together. One shiver each, once a winter, and nobody would have to die." He smiles. ` + (flag(S, 'told_realm') ? `"You should never have told them, my child."` : `"And nobody would ever need to know."`),
  options: [
    { id: 'hear', label: 'Listen to his plan', hint: "He has spent his whole life on these sums. Listening costs nothing.",
      effects: [{ rel: 14, house: 'sarn',
      why: "You are the first one who has ever checked his numbers." }, { keepers: 5,
      why: "They don't know what you talked about. They only saw how happy he was." }], hidden: [{ flag: 'sarn_path' }, { later: 'the_list', in: 2 }], agenda: 'sarn',
      outcome: S => `He draws it for you on the tablecloth. You check his numbers twice, and he is right. It would work. Only later, when you're washing the ink off your hands, do you hear that one sentence again: ` + (flag(S, 'told_realm') ? `"You should never have told them."` : `"Nobody would ever need to know."`),
      council: { whisperer: ["He'll be so happy, {grace}. And then he'll ask you for more.", "He's an old man with a dream. It costs us nothing to listen to him.", "For forty years nobody had wanted to hear it. Now he thought that you were on his side.", 'the_list'] } },
    { id: 'home', label: 'Send him home in a cart', hint: "You want no part of it. He came the whole way on foot.",
      effects: [{ rel: -10, house: 'sarn',
      why: "He isn't angry. He is disappointed, and that's worse for his priests." }, { keepers: -4 }, { honor: 4 }], hidden: [{ flag: 'refused_malachar' }],
      outcome: `He kisses your hand. Most people say no at first, he tells you, and then one winter they change their minds. He will pray that you don't wait too long. {warden} has bandaged his feet, and won't look him in the face.`,
      council: { whisperer: ["Your priests will be hurt. He walked here, {grace}, and he's past seventy.", "Nobody will notice, {grace}. He came alone, and he'll go home alone.", "Half the town had seen his feet when he arrived."] } },
    { id: 'hold', label: 'Lock him up', hint: 'It means war with Sarn. Half your people pray to him.',
      effects: [{ war: 'sarn' }, { dread: 6 }, { keepers: -10,
      why: "You have locked up the man they pray to." }], hidden: [{ flag: 'malachar_held' }],
      outcome: `He looks around his cell, and likes it. It's bigger than his room at home. "You'll want somebody to talk to about it," says the Luminary. "There are only about five of us in the whole world, you know, who understand what it's like."`,
      council: { marshal: ["It means war, {grace}. And half of our own people will pray for the other side.", "Without him they'll fall apart. An army doesn't march for a man in a cell.", "They don't march for a man in a cell. They march for a saint."] } },
  ],
});
// the plan needs a winter or two to build, and in the meantime there is a list. Number thirty-one is somebody you know
const thirtyOne = S => (flag(S, 'prue') ? `Prue, the tanner's girl.` : chose(S, 'road_people') ? `Peg Tanner, who carried her own front door here.` : chose(S, 'pie_safe') ? `the smallest of the six children who stole Cook's pie.` : `Hob, the mason, who made your father's tomb.`);
decision({
  id: 'the_list', kind: 'chain', title: 'A list of two hundred names', scene: 'council', speaker: 'petitioner', speakerName: 'A young priest from Sarn', order: 9, urgent: true, long: true,
  when: S => !!flag(S, 'sarn_path') && there(S, 'sarn') && status(S, 'sarn') !== 'war',
  text: S => `The Luminary thinks that you agreed to his one great fire. Until it's ready, he writes, it would be fairer to choose who dies for the fires. A young priest has brought you his list: two hundred of your people. Most of them are old, or live alone. Your council has left the room.\nThese two hundred would spend the winter in one house, without a stove. The fires would take them, and nobody else. All it needs is your name. Number thirty-one is ` + thirtyOne(S),
  options: [
    { id: 'sign', label: 'Sign it', hint: 'Two hundred die, so that two thousand may live.',
      effects: [{ ember: 6 }, { keepers: 8 }, { honor: -12 }], hidden: [{ flag: 'the_list', v: 'signed' }, { ash: 14 }], agenda: 'sarn',
      outcome: `It's all done very kindly, with blankets and carts. In the new year every family gets flowers and a card from the holy city. It's the middle of winter. Those flowers must have been grown somewhere very warm.` },
    { id: 'strike', label: 'Cross out number thirty-one', hint: "Somebody you know. You'd sign for all the others.",
      effects: [{ ember: 6 }, { keepers: 4,
      why: "The fires burn high this winter, and nobody asks them why." }, { honor: -14 }], hidden: [{ flag: 'the_list', v: 'signed' }, { flag: 'struck_one' }, { ash: 14 }],
      outcome: `His answer comes at once. He understands completely, he writes. He has done the same himself. To keep the number right, he has put somebody else on the list instead. She is six.` },
    { id: 'name', label: 'Add your own name', hint: 'At the top. If somebody has to go, you go first.',
      effects: [{ honor: 6 }, { rel: -4, house: 'sarn',
      why: "He had thought that you understood him." }], hidden: [{ flag: 'the_list', v: 'named' }, { unflag: 'sarn_path' }],
      outcome: `The list comes back with a line through your name, and a note: "Then who would sign the next one?" He tried it too, he writes, in his first year, until a friend talked him out of it. The other two hundred names are still waiting. You don't sign.` },
    { id: 'tear', label: 'Tear it up', hint: 'No list, and no great fire. He will have a copy.',
      effects: [{ rel: -16, house: 'sarn',
      why: "He had chosen every one of those names himself, by candlelight." }, { keepers: -6,
      why: "Without the list they have to go back to not knowing who it will be." }, { honor: 6 }], hidden: [{ flag: 'the_list', v: 'torn' }, { unflag: 'sarn_path' }],
      outcome: `Two hundred people make a very small noise when you tear them up. The young priest kneels down to pick up the pieces, and doesn't get up again. "I was number ninety-four," she says.` },
  ],
});
decision({
  id: 'council_of_crowns', kind: 'story', outside: true, title: 'Every ruler in one room', scene: 'feast', speaker: 'lanternford', order: 12, urgent: true,
  trigger: S => S.t >= 21 && S.t <= 26 && there(S, 'lanternford') && status(S, 'lanternford') !== 'war' && (revealed(S) ? S.t >= 22 : S.t >= 25),
  text: `The free city of Lanternford has invited every ruler in the land, and they have all come. It took an hour to make sure that all chairs were the same height. Now Speaker Odile Tarn, who leads the city, reads out the next point: "The north."\nThey all turn around and look at you, because you live next to the Grey. For a quarter of an hour every crown in the land will listen to you. It won't happen again.`,
  options: [
    { id: 'tell', label: 'Tell them the truth', hint: S => (flag(S, 'told_realm') ? "Every fire kills people. So far they have only heard it as gossip." : "Every fire kills people. Almost all of them have one at home."), req: S => (revealed(S) ? null : "You don't know the truth yet. You only know that something is wrong."),
      effects: [{ honor: 8 }, { rel: 6, house: 'all' }, { rel: -28, house: 'sarn', if: S => !flag(S, 'told_realm'),
      why: "You have told everybody what he had kept quiet for forty years." }, { rel: -14, house: 'sarn', if: S => !!flag(S, 'told_realm'),
      why: "You said it to every ruler in the land, and he was sitting there." }, { keepers: -5,
      why: "Now every priest in the land has to answer questions." }], hidden: [{ flag: 'crowns_told' }],
      outcome: `You tell them what the fires do, and to whom. When you have finished, nobody will look at the lamps. Lady Ysolde of Merrow has taken off one glove, and is holding her own hand. "Does anybody want to vote?" Odile Tarn asks at last, very quietly.`,
      council: { whisperer: ["They'll believe you, {grace}. The Luminary will never forgive you.", "They'll say that you have gone mad. Every one of them has a fire at home.", S => (flag(S, 'told_realm') ? "They had all heard the gossip. They had only been hoping that it wasn't true." : "Every one of them had wondered about it at some time. Nobody had ever dared to ask.")] } },
    { id: 'warn', label: 'Warn them about the Grey', hint: S => (revealed(S) ? "It's coming south. You don't tell them why." : "It's coming south. That is all you know."),
      effects: [{ rel: 4, house: 'all' }, { dread: 3 }, { do: 'ready', k: 'allies', n: 5 }], hidden: [{ flag: 'crowns_warned' }],
      outcome: `They believe you. You had been ready for anything but that. All of them go home the same night, without their dinner, to look after their own doors.`,
      council: { marshal: ["They'll believe you. And then they'll all run home to look after themselves.", "They'll laugh at us, {grace}. None of them has ever seen it.", "Every one of them has had people at the gate this year who were running from the mist."] } },
    { id: 'buy', label: 'Invite them all to dinner', hint: "You make friends, and nobody is frightened. They will still know nothing.",
      effects: [{ gold: -120, scale: true }, { rel: 12, house: 'lanternford' }, { rel: 12, house: 'merrow',
      why: "Lady Ysolde had never been to a dinner that cost her nothing." }, { rel: 8, house: 'fens' }], hidden: [{ flag: 'crowns_dined' }],
      outcome: `It's an excellent dinner, and nobody mentions the north once. Cutter Maud, who leads the marsh robbers, goes home with twenty-two silver spoons in her coat. Speaker Tarn has them written down as a gift.`,
      council: { chancellor: ["It will cost a fortune, and they'll all like you a little better.", "One good dinner, {grace}, and every one of them will send us soldiers.", "They had eaten too well to talk about the north, and so nobody did."] } },
  ],
});

// The line on the stairs: what it is to know, and to be asked anyway.
const shown = S => !!(flag(S, 'liora_nursed') || flag(S, 'liora_bark') || flag(S, 'warm_house') || flag(S, 'buckle_warm') || chose(S, 'road_people'));
decision({
  id: 'the_stair', kind: 'story', title: S => (flag(S, 'told_realm') ? 'One man came anyway' : 'The sick on your stairs'), scene: 'hearth', speaker: 'none', order: 14,
  trigger: S => revealed(S) && !!chose(S, 'who_knows') && S.t > seen(S, 'who_knows') && S.t <= 27 && (!chose(S, 'it_gets_out') || !!flag(S, 'told_realm')),
  text: S => (flag(S, 'told_realm')
    ? `Every morning the sick used to wait on the stairs down to your magic fire. Then you told everybody the truth: whenever the fire heals one person, it kills another. Since then nobody has come.\nToday there is one man. His son is asleep on his shoulder, about four years old, with very red cheeks. It's the red sleep, and only the fire can wake him. The man knows what he is asking for. He can't look at you.`
    : `Every morning the sick wait on the stairs down to your magic fire. You haven't told them the truth: whenever the fire heals one person, it kills another. Today there are twenty-three, with blankets.\nThe man at the front has his son asleep on his shoulder, about four years old, with very red cheeks. It's the red sleep, and only the fire can wake him. The man moves to one side, so that you can get past.`),
  options: [
    { id: 'no', label: 'Tell him no', hint: 'His son will die. He should hear it from you.',
      effects: [{ honor: 5 }, { commons: -6, if: S => !flag(S, 'told_realm'),
      why: "Twenty-three people went home without help, and every one of them has a street." }, { commons: -6, if: S => !!flag(S, 'told_realm'),
      why: "The whole town had seen him carry the boy up to you." }], hidden: [],
      outcome: S => (flag(S, 'told_realm')
        ? `"I know," he says. "I know. I only thought that I'd ask." He goes back up, one step at a time. Halfway up he has to stop, to get a better hold on the boy.`
        : `"All right," says the man, and thanks you for coming down yourself. Then he has to climb back up, past all the others, one step at a time. Each of them moves aside for him.`),
      council: { warden: [S => (flag(S, 'told_realm') ? "He'll go home, child. The boy won't live." : "He'll go home, child, and so will the others. The boy won't live."), "He'll scream at you, child. Let him. He has every right to.",
        S => (flag(S, 'told_realm') ? "He had known it before he came. He only wanted to be sure that he had tried everything." : "He had no breath left for shouting. He still had to carry the boy home.")] } },
    { id: 'one', label: 'Save the boy', hint: S => (S.oaths && S.oaths.some(o => o.id === 'cold_crown' && o.status === 'open') ? 'You swore never to do it. Not once, not for anyone.' : 'Somebody whom you will never meet dies for him.'),
      effects: [{ ember: -2 }, { commons: 3 }], hidden: [],
      outcome: S => (flag(S, 'told_realm')
        ? `The boy wakes up, and is angry about it. His father is holding on to your sleeve. You both know what you have just done. After a while he says, "I'll have to find out who it was, won't I?" You tell him that you will find out for him.`
        : `The boy wakes up, and is angry about it. His father can't speak. Then you look up. The other twenty-two are still standing there, and all of them have seen you do it.`),
      council: { warden: [S => (flag(S, 'told_realm') ? "He'll wake up, child. And tomorrow the stairs will be full again." : "He'll wake up, child. And everybody on those stairs will want the same."), "Nobody needs to hear of it, child. It's only one little boy.",
        S => (flag(S, 'told_realm') ? "The whole town had seen him carry the boy up here. Now it saw the boy run home." : "There were twenty-two people standing behind him.")] } },
    { id: 'soup', label: 'Keep him warm without magic', hint: "Soup, blankets, people beside him day and night. It doesn't always work.",
      req: S => (shown(S) ? null : "You don't know how. Nobody here has ever cured the red sleep that way."),
      effects: [{ gold: -20, scale: true }, { commons: 2 }], hidden: [],
      outcome: `Cook takes him on her lap beside the stove, and tells him about a dog she used to have. For eleven nights he is never alone. It isn't enough. His father comes up the kitchen stairs by himself. He thanks everybody, and asks if he can keep the blanket.`,
      council: { warden: ["It helps, child. But I've never seen it help anybody who is that far gone.", "He'll be on his feet in two weeks, child, if nobody leaves him alone.", "He had lain alone in the cold for too long before his father carried him here."] } },
    { id: 'wall', label: 'Wall up the stairs', hint: 'Then nobody has to tell them no.',
      effects: [{ mat: -10 }, { keepers: -8,
      why: "You have walled up the fire, and they are on the wrong side of it." }, { dread: 4 }], hidden: [],
      outcome: `By evening there is a wall across the stairs. Within a week people have begun to leave things in front of it. Most of them are candles. One is a pair of boots, about as long as your finger.`,
      council: { warden: ["They'll stop asking, child. The priests won't forgive you for it.", "They'll turn around and go to the Luminary, child, and that will be that.", "It's two weeks to Sarn on foot. Most of them had only just managed the stairs."] } },
  ],
});
decision({
  id: 'jubilee_2', kind: 'story', outside: true, title: 'A hundred places for your sick', scene: 'shrine', speaker: 'petitioner', speakerName: 'A priest from Sarn', order: 13, urgent: true,
  trigger: S => winter(S) && S.t >= 22 && S.t <= 27 && revealed(S) && !!chose(S, 'jubilee') && ['war', 'vassal'].indexOf(status(S, 'sarn') || 'war') < 0 && !standsIn(S, 'sarn'),
  text: S => `It's the first snow, and the Luminary of Sarn holds his great healing day again. He wants to heal ten thousand people, and he has kept a hundred places for yours. You know the price now: whenever one gets well, somebody else freezes to death.` + (flag(S, 'told_realm') ? ` Your people know it too.\n` : `\n`) +
    (chose(S, 'jubilee') === 'send' ? `The thirty whom you sent last time are standing in your yard in their good coats. They want to help carry the others.`
      : `There are sick people in your yard again. One woman was here last time, when you sent them all home. She is worse now, and she has washed her face.`),
  options: [
    { id: 'send', label: 'Send a hundred of yours', hint: "They would be home by Sunday, and healthy. A hundred others wouldn't.",
      effects: [{ commons: 8 }, { rel: 8, house: 'sarn', if: S => chose(S, 'jubilee') === 'send',
      why: "He had worried that you would say no this time." }, { rel: 8, house: 'sarn', if: S => chose(S, 'jubilee') !== 'send',
      why: "He had worried that you would say no again." }, { honor: -7 }], hidden: [{ grey: 3 }], agenda: 'sarn',
      outcome: `They come home singing. That night you have all the shutters closed on the north side of the castle. You tell your servants that it's because of the wind.`,
      council: { chancellor: ["A hundred families will thank you. You will know what it cost, {grace}.", "You'll sleep well after that, {grace}. You have saved a hundred people.", "A hundred others froze for them, and you were the one who knew it."] } },
    { id: 'wake', label: 'Let nobody sleep alone tonight', hint: 'In every village in the north. You will miss a few doors.',
      effects: [{ gold: -45, scale: true }, { grain: -10 }, { commons: 5 }, { keepers: -5,
      why: "It's their holiest night, and you told people to lock the door against it." }], hidden: [{ do: 'ready', k: 'folk', n: 6 }],
      outcome: S => `Every village that a rider can reach spends the night in one room, telling stories, with the door wedged shut. In the morning only one of your people is dead. It's ` + (chose(S, 'jubilee') === 'send' ? `the girl who came home last time with her crutches over her shoulder.` : `the woman who had washed her face.`) + ` They were holding both her hands.`,
      council: { warden: ["It will save most of them, child. I don't think that it will save every one.", "They'll all be asleep by midnight, child. People always are.", "Nobody let anybody fall asleep. They had been told what would happen."] } },
    { id: 'write', label: 'Ask him to call it off', hint: 'He has never done that for anyone. He always answers letters.',
      effects: [{ honor: 3 }, { rel: -5, house: 'sarn',
      why: "He had hoped that you were past that by now." }], hidden: [{ grey: 3 }],
      outcome: `He answers at once, in his own handwriting. He understands completely. He felt just the same, he writes, in the first year after he found out. He'll keep your hundred places open, in case you change your mind.`,
      council: { whisperer: ["He'll answer, {grace}. I don't think that he'll do it.", "He'll think about it, {grace}. He's a kind man.", "He is a kind man. But he had thought about it already, forty years ago."] } },
  ],
});
decision({
  id: 'the_song', kind: 'story', title: 'A song about you', scene: 'village', speaker: 'petitioner', speakerName: 'A man who sells songs', order: 60, patient: 26,
  trigger: S => revealed(S) && !!chose(S, 'what_now') && S.t >= seen(S, 'what_now') + 4 && S.t >= 20 && S.t <= 27,
  text: S => `A man in the market sells a song about you, for a penny a sheet. It has sixteen verses and a good tune, and everybody is singing it.\n` +
    (flag(S, 'rake') || flag(S, 'told_realm')
      ? `In every verse you are {name} the Cold, ` + (flag(S, 'told_realm') ? `who told them where the warmth comes from` : chose(S, 'the_stair') === 'one' ? `who healed one child and no others` : `who won't use the fire`) + `. It isn't even a new song. They used to sing it about your father, and they have only changed the name. ` + (flag(S, 'told_realm') ? `There is one other difference. When it was about him, they laughed.` : `On some of the sheets you can still see where his was scratched out.`)
      : `In every verse you are {name} the Warm, who heals every child. The hermit is listening too, the old man who walked out of the Grey. "They used to sing that one about me," he says. "They've only changed the name."`),
  options: [
    { id: 'learn', label: 'Learn it by heart', hint: 'And sing it at supper, in front of everybody.',
      effects: [{ honor: 3 }, { commons: 2 }], hidden: [{ inc: 'bond' }],
      outcome: S => (flag(S, 'rake') || flag(S, 'told_realm')
        ? `You sing all sixteen verses. In the seventh ` + (home(S) ? `your sister` : `Cook`) + ` comes in with the harmony, and by the ninth the whole hall is singing. You can hear that it isn't the first time.`
        : `They all sing with you. Long after the others have stopped, somebody out in the stable is still singing it, quietly, with a different name in it.`),
      council: { whisperer: ["They'll love it, {grace}. It will be a long evening.", "They won't know where to look. One doesn't sing songs about oneself.", "They all knew the words much better than you did."] } },
    { id: 'buy', label: 'Buy every sheet he has', hint: 'Six hundred of them. That should put an end to it.',
      effects: [{ gold: -15 }], hidden: [],
      outcome: `He thanks you very much, walks home, and prints six hundred more. On the new ones he has put your name in bigger letters.`,
      council: { chancellor: ["It won't help, {grace}. Everybody knows it by heart already.", "Without the sheets they'll have forgotten it in a week.", "You had bought the paper. He still had the printing block."] } },
    { id: 'let', label: 'Let them sing', hint: 'They have to call you something.',
      effects: [{ commons: 3 }], hidden: [],
      outcome: S => (flag(S, 'rake') || flag(S, 'told_realm')
        ? `All that winter you hear it through the floors. There is a verse about your father's gloves that you had never really listened to. It's true. He never took them off to shake hands with anybody.`
        : `When you ride past, people hold their children up at the windows to see you. After a while you notice that you have started to wave.`),
      council: { whisperer: ["They'll go on singing it. In the end you'll be humming it yourself.", "In a month nobody will be singing it, {grace}. Songs like that never last.", "That one had lasted for a hundred years already. They had only changed the name."] } },
  ],
});
decision({
  id: 'nobody_this_year', kind: 'story', title: 'This year nobody walked north', scene: 'snow', speaker: 'petitioner', speakerName: 'The sergeant of the watch', order: 22, urgent: true,
  trigger: S => winter(S) && S.t >= 26 && S.t <= 27 && !!(S.prov.lastlight && S.prov.lastlight.owner === 'player') && !(flag(S, 'dragon_burned') === 'lastlight' && !flag(S, 'burned_rebuilt')),
  text: S => `The sergeant has come down from Lastlight, your fort in the north, to report that nothing has happened. That's what worries him. Every winter some of those who died of the red sleep walk past his fort, barefoot, going north. This winter nobody has come.` +
    (seen(S, 'dark_rings') >= S.t - 5 ? ` Last year there was a long line.` : ``) + `\n"I've been watching for thirty years, {grace}," he says. "I'd be grateful if somebody told me that I can stop. I can't seem to do it by myself."`,
  options: [
    { id: 'stop', label: 'Tell him that he can stop', hint: 'He is asleep on his feet. You lose your best pair of eyes.',
      effects: [{ honor: 3 }, { commons: 3 }, { do: 'ready', k: 'walls', n: -4 }], hidden: [{ flag: 'sergeant_sleeps' }],
      outcome: `He sleeps for two days, in the guardroom, with his boots on. A boy of seventeen has taken his place on the wall. Every night until spring the boy writes the same two words in the book, in beautiful handwriting: "All quiet."`,
      council: { marshal: ["He'll sleep for a week. And we'll have a boy up there who sees nothing.", "Anybody can look over a wall, {grace}. We won't notice the difference.", "The boy was waiting for something to happen. The sergeant would have seen that nothing did."] } },
    { id: 'back', label: 'Send him back up', hint: 'Nobody else would have noticed.',
      effects: [{ lords: 2, why: "They sleep better if he doesn't." }, { do: 'ready', k: 'walls', n: 5 }], hidden: [],
      outcome: `"Yes, {grace}," he says. He had known that you would say it. He only asks for a better lantern. At the door he turns around and salutes, which nobody has ever seen him do. He isn't very good at it.`,
      council: { marshal: ["He'll go back up, {grace}. And we'll know at once if anything moves.", "He'll fall asleep on that wall, {grace}. Just look at him.", "He couldn't fall asleep. He hadn't slept for weeks, because nobody came, and he didn't know why."] } },
    { id: 'hermit', label: 'Ask the hermit', hint: "He came out of the Grey himself, and he used to count them.",
      effects: [{ keepers: -2,
      why: "You asked a beggar about the dead, and not a priest." }], hidden: [{ do: 'ready', k: 'folk', n: 4 }],
      outcome: `He has stopped counting. "They used to pass me one at a time." He looks toward the north. "Now they've all stopped out there, and nobody goes to join them. I can only think of one reason, {grace}. You don't walk to people who are coming to you."`,
      council: { whisperer: ["He'll know something, {grace}. Your priests won't like it that you asked him.", "He's an old man who talks to himself. He won't be any help.", "He had lived among them for longer than he had lived with us."] } },
  ],
});

// ------------------------------------------------------------------- the last evening
wall({ who: 'The people with the doors', when: S => !!flag(S, 'doors_in'), text: 'The people whom you took in have taken down their front doors again, and built a wall with them by the river.' });
wall({ who: 'The people with the doors', when: S => !!flag(S, 'road_closed'), text: 'Some of the people out there in the snow are carrying front doors. You closed the road to them.' });
wall({ who: 'The killer from your pantry', when: S => !!flag(S, 'pantry_man'), text: 'He once hid in your pantry to kill you. Tonight he guards the kitchen stairs for you, with the same knife.' });
wall({ who: 'Liora\'s riders', when: S => home(S) && S.liora.role === 'commander', text: 'Seventy horsemen and a mule are waiting behind the gate for your sister. All of them wear knitted hats, the mule too.' });
