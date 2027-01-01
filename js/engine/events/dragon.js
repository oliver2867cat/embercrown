// What a dragon is for, and what is in the fog. Nightjar at war, on one side or the other; four things in the Grey before anyone
// understands it; three from the last two years. There is no joke in this file. Spoilers throughout.
import { decision, wall } from '../events.js';
import { chron, step, tell } from '../core.js';
import { PROVINCES, PROVINCE_IDS, SEAT_OF } from '../data/provinces.js';
import { HOUSES } from '../data/ids.js';
import { KNOWN_AS } from '../data/houses.js';
import { chose, flag, hostIn, owns, rel, revealed, seen, status } from '../data/storylib.js';

// ---------------------------------------------------------------------------------------- who, and which town
const held = (S, h) => PROVINCE_IDS.filter(p => S.prov && S.prov[p] && S.prov[p].owner === h);
const pop = (S, p) => (S.prov[p] && S.prov[p].pop) || 0;
const nest = S => !!status(S, 'dravane') && held(S, 'dravane').indexOf('drakespire') >= 0;       // she lives, and so does he
const free = (S, h) => h !== 'dravane' && ['peace', 'truce'].indexOf(status(S, h)) >= 0;
const fighting = (S, c) => status(S, c.h) === 'war';
const friend = S => ['pact', 'ally', 'vassal'].indexOf(status(S, 'dravane')) >= 0 || (!!flag(S, 'wed_seraphine') && status(S, 'dravane') !== 'war');
// a town of theirs: next to your land if there is one, and never the seat while they have another
function town(S, h) {
  const all = held(S, h), l = all.filter(p => p !== SEAT_OF[h]), near = p => (PROVINCES[p].adj.some(q => owns(S, q)) ? 1 : 0);
  return (l.length ? l : all).sort((a, b) => near(b) - near(a) || pop(S, b) - pop(S, a))[0] || null;
}
const from = (S, t, n) => S.t >= t + (Math.abs(S.seed || 0) + t * 5) % n;                    // not the same season in every reign
// whom she would name: the strongest you are at war with; later her own enemy, or whoever likes you least, a pact or no pact
function foe(S) {
  const has = HOUSES.filter(h => h !== 'dravane' && status(S, h) && town(S, h)), by = (a, b) => rel(S, a) - rel(S, b);
  const war = has.filter(h => status(S, h) === 'war').sort((a, b) => (S.houses[b].power || 0) - (S.houses[a].power || 0))[0];
  if (war || S.t < 22) return war || null;
  const open = has.filter(h => free(S, h) && h !== 'fens').sort(by), hers = has.filter(h => (free(S, h) || status(S, h) === 'pact') && (S.houses.dravane.wars || []).indexOf(h) >= 0)[0];
  if (hers || (open.length && (rel(S, open[0]) <= -8 || S.t >= 26))) return hers || open[0];
  return from(S, 23, 4) ? has.filter(h => status(S, h) === 'pact' && h !== 'fens').sort(by)[0] || null : null;
}
const target = S => { const h = foe(S); return h ? { h, p: town(S, h) } : null; };
// a town of yours: on her border if there is one, never the keep, the fort only if there is nothing else
const mine = S => held(S, 'player').filter(p => p !== 'cinderfell').sort((a, b) => (a === 'lastlight') - (b === 'lastlight')
  || PROVINCES[b].adj.some(q => held(S, 'dravane').indexOf(q) >= 0) - PROVINCES[a].adj.some(q => held(S, 'dravane').indexOf(q) >= 0) || pop(S, b) - pop(S, a))[0] || null;

const named = c => (KNOWN_AS[c.h] ? `{h}, ${KNOWN_AS[c.h]}` : `{h}`);

// ---------------------------------------------------------------------------------------- she offers
const BURN = [{ peace: 'ctx', if: fighting }, { gold: 90, scale: true, if: (S, c) => !fighting(S, c) }, { power: -6, house: 'ctx' }, { pop: -3, p: 'ctx' }, { rel: -30, house: 'ctx' },
  { dread: 14 }, { honor: -12, if: (S, c) => status(S, c.h) !== 'pact' }, { honor: -18, if: (S, c) => status(S, c.h) === 'pact' }, { commons: -8, why: 'In every village here somebody had a cousin in that town.' }];
const BURNT = [{ flag: 'dragon_used' }, { unflag: 'dragon_refused' }, { chronicle: 'The Queen\'s dragon burned {p}, because the crown had asked for it. Nobody has told this chronicle how many died.' }, { later: 'dragon_field', in: 0 }];
decision({
  id: 'dragon_offer', kind: 'story', title: 'The Queen offers you her dragon', scene: 'council', speaker: 'dravane', order: 14,
  trigger: S => S.t >= 16 && S.t <= 30 && nest(S) && !flag(S, 'dragon_burned') && !!foe(S) && (friend(S) || (S.t >= 24 && status(S, 'dravane') === 'peace' && rel(S, 'dravane') > -20)),
  setup: target,
  text: (S, c) => `Queen Seraphine of Dravane, who has the last dragon, ` + (fighting(S, c) ? `has come to talk about your war with ${named(c)}. "I can end it tonight," she says.`
    : status(S, c.h) === 'pact' ? `doesn't trust your pact with ${named(c)}. One day they will break it, she says. "I can make sure that they never do."`
      : (friend(S) ? `` : `owes you nothing. But she `) + `is afraid of ${named(c)}. One day they will attack you, she says. "I can settle it tonight."`) +
    `\nHer dragon, Nightjar, would burn one of their towns, {p}, with everyone in it. ` + (fighting(S, c) ? `Then they would beg you for peace. ` : `Then they would pay you anything to be left alone. `) +
    `No dragon has burned a town since her grandmother's time. "I had to learn as a girl what it means," says Seraphine. "I don't want to do it. But if you ask me, I will."`,
  options: [
    { id: 'ask', label: 'Ask her to burn the town', hint: 'It would be over tonight. Thousands of people live there.', effects: BURN, hidden: BURNT,
      advocate: 'marshal', outcome: `Seraphine asks how many people live there. You tell her, roughly. "No," she says. "How many?" So a clerk looks it up. She writes the number on the inside of her wrist, and goes out to the dragon. He gets up slowly, because he is cold.`,
      council: { marshal: ["It will be over by tonight. After that, every other ruler will be afraid of you.", "They'll be mad with anger, {grace}. They'll come for us with everything that they have left.", "A whole town was gone in one evening. Nobody was angry. They were too frightened."],
      warden: ["Your own people will be afraid of you as well, child, and they'll hide it from you.", "They'll weep for that town, child. Then they'll thank you that it's over.", "Now everyone in your own villages knows what you are able to ask for."] } },
    { id: 'no', label: 'Tell her no', hint: S => (foe(S) && status(S, foe(S)) === 'war' ? 'The war goes on, and your own soldiers will die in it.' : 'The town lives. Your lords will hear that she made the offer.'),
      effects: [{ loseMen: 0.1, if: fighting, why: 'Your war goes on without the dragon, and they died in it.' }, { lords: -6, why: "They would have let her do it." }, { honor: 6 }, { rel: 8, house: 'dravane' }], hidden: [{ flag: 'dragon_refused' }, { later: 'dragon_refused', in: 2 }],
      advocate: 'chancellor', outcome: `Seraphine closes her eyes for a moment. "Good," she says. Then she eats everything that is on the table, standing up, and goes out to the dragon. Through the door you can hear her telling him, again and again, that nobody needs him today.`,
      council: { chancellor: ["Your lords won't understand it. I believe that the Queen will be the only one who thanks you.", "She'll feel insulted. A queen doesn't offer you her dragon twice.", "She had hoped all day that you would say no."] } },
    { id: 'scorn', label: 'Throw her and the dragon out', hint: 'In front of your lords. She came as a friend. She has a dragon.',
      effects: [{ loseMen: 0.1, if: fighting, why: 'Your war goes on without the dragon, and they died in it.' }, { lords: 5 }, { commons: 4,
      why: "In the inns they are singing about the Queen and her pet." }, { rel: -28, house: 'dravane' }], hidden: [{ flag: 'dragon_refused' }, { flag: 'dragon_scorned' }],
      outcome: `You call her a murderer with a pet, with all the doors open, and your lords laugh. Seraphine listens to the end. "I've been called that before," she says, "by people who came to me a year later and asked for him." By evening she and the dragon are gone.`,
      council: { whisperer: ["Your lords will love it. She'll never forgive you, and she still has the dragon.", "She won't mind, {grace}. She never wanted to do it.", "She had come to help you, although she hated it, and you let your lords laugh at her."] } },
  ], long: true,
});
decision({
  id: 'dragon_field', kind: 'chain', title: 'The town you had burned', scene: 'ashes', speaker: 'none', order: 0, urgent: true, cause: false,
  text: `You asked for Queen Seraphine's dragon, and he burned {p}. Now you have ridden there to see it. The people had never seen a dragon before, and nobody had told them to run. It was a fine evening. So they came out of their houses to look at him.\nThey are still lying where they stood. Most of them have one arm up, to shade their eyes, because the sun was low. Your soldiers are waiting for an order.`,
  options: [
    { id: 'walk', label: 'Walk through the whole town', hint: 'Your lords want to leave. But you gave the order for this.',
      effects: [{ honor: 5 }, { lords: -4, why: "You made them walk behind you." }], hidden: [{ later: 'dragon_after', in: 2 }],
      outcome: `You walk down the street to the end. There is a gate, and behind it a green field with cows in it, where nothing has happened at all. One of them comes over to you. You stand there for a while. Then you have to go back, the same way.`,
      council: { marshal: ["It won't help anyone here, {grace}. But the men will remember that you looked.", "The men want to go home, {grace}. They'll only hate you for it.", "They had expected you to look away, and you didn't."] } },
    { id: 'bury', label: 'Bury them, one by one', hint: 'Your own soldiers must do it, with their hands. It will take a week.',
      effects: [{ gold: -30, scale: true }, { commons: 4,
      why: "Every one of them got a grave, and a name wherever somebody knew it." }, { manpower: -2, why: 'Some of the men lay down their spears and go home.' }], hidden: [{ later: 'dragon_after', in: 2 }],
      advocate: 'warden', outcome: `Two companies dig for eight days. The arms won't go down, so {marshal}, your marshal, has every grave made wider. The men are promised double pay. At the end of the month most of that money is still lying on the table. They don't want it.`,
      advice: { warden: "They had names, child. Nobody should be shovelled into a hole from a cart." },
      council: { marshal: ["They'll do it. But some of them won't be soldiers any more when it's over.", "Give them double pay, and they'll do it. A soldier forgets a bad week quickly.", "They had buried soldiers before. They had never buried whole families."] } },
    { id: 'leave', label: 'Leave them lying there', hint: 'The enemy should see what it costs to be against you.',
      effects: [{ dread: 7 }, { honor: -6 }, { power: -2, house: 'ctx', why: 'Some of their soldiers go home, and don\'t come back.' }], hidden: [{ later: 'dragon_after', in: 2 }],
      advocate: 'marshal', outcome: `The enemy sends one rider. His horse refuses to go in, so he ties it up and walks. He starts at noon, and it's nearly dark when he comes out at the other end. He had brought a long letter full of threats. He doesn't give it to you.`,
      council: { marshal: ["Whoever comes to look will go home and talk about it. Nobody will want to fight us.", "They'll see it, and they'll swear revenge. We'll have to fight every one of them.", "The rider had been angry when he went in. He walked past three thousand people."] } },
  ],
});
decision({
  id: 'dragon_after', kind: 'chain', title: 'She counted the dead', scene: 'drake', speaker: 'dravane', long: true, cause: false,
  when: S => nest(S) && status(S, 'dravane') !== 'war',
  text: `Queen Seraphine's dragon burned a whole town, because you asked her to. Now she knows how many people died: two thousand, eight hundred and seventy-one. She has counted them, street by street.\nThe dragon won't eat. He lies on your roof with his back to the town. And when you ride through your own villages, people go inside and shut their doors. "There's one thing that we have to settle," says the Queen. "If you ask me again, do I do it again?"`,
  options: [
    { id: 'swear', label: 'Swear never to ask her again', hint: 'Not even if an army is standing at your gate.',
      effects: [{ honor: 8 }, { commons: 6,
      why: "When you ride past now, a few doors stay open." }, { dread: -8 }, { rel: 8, house: 'dravane',
      why: "She had been afraid that you would ask again." }, { lords: -5,
      why: "You have given away the strongest weapon in the world." }], hidden: [{ flag: 'dragon_sworn' }],
      advocate: 'warden', outcome: `You both swear it on the roof, with one hand on the dragon, because she says that he should hear it. Seraphine gets as far as "never" and has to start again. By the end he has stopped shivering. The next morning he eats a sheep.`,
      advice: { warden: "Say it out loud, child, so that everybody can remind you of it." },
      council: { marshal: ["Your people will breathe again. So will everyone who wants to attack us.", "Nobody will believe it. An oath doesn't bring that town back.", "The Queen had sworn it as well. And without her nobody can ask the dragon for anything."] } },
    { id: 'order', label: 'Agree when he may be used', hint: 'In writing. Then nobody has to decide it in the middle of a night.',
      effects: [{ dread: 6 }, { do: 'ready', k: 'host', n: 5, why: 'If it has to be, the dragon will fight on your side.' }, { commons: -6,
      why: "They ask each other how large the number is." }], hidden: [{ flag: 'dragon_order' }],
      advocate: 'whisperer', outcome: `It's a short paper. It says who may ask for the dragon, and for what reason. There is an empty space for how many people he may kill. Seraphine writes a number into it, and turns the paper round so that you can read it. You both sign.`,
      council: { whisperer: ["Our enemies will hear of it and be afraid. So will our own people.", "People will feel safer once there is a clear rule.", "Somebody told them that the rule has a number in it."] } },
    { id: 'nothing', label: 'Give her no answer', hint: 'She will understand that you might ask again.',
      effects: [{ lords: 5,
      why: "They are glad that the dragon can still be used." }, { rel: -8, house: 'dravane', why: "She had asked you for a promise." }, { dread: 3 }], hidden: [{ flag: 'dragon_unsaid' }],
      outcome: `She waits for a long time. Then she says, "I see," and leaves. A month later, to the day, a card comes from her castle. On it is the number, 2,871, in her own hand, and nothing else. The next month there is another one. They are never late.`,
      council: { whisperer: ["She'll take it as an answer. I don't think that she'll forgive it.", "She'll be glad. She wants to forget that evening as much as you do.", "She didn't want to forget it. She had walked through all those streets to count them."] } },
  ],
});
decision({
  id: 'dragon_refused', kind: 'chain', title: "The town you didn't burn", scene: 'hall', speaker: 'dravane', cause: false,
  setup: (S, c) => {
    if (!nest(S) || status(S, 'dravane') === 'war' || !status(S, c.h)) return null;
    const p = held(S, c.h).indexOf(c.p) >= 0 ? c.p : town(S, c.h);
    return p ? { p } : null;
  },
  text: (S, c) => (fighting(S, c)
    ? `Queen Seraphine had offered to burn {p} for you, and you said no. So your war with ${named(c)}, went on. A hundred and ninety of your soldiers have died since then. Their names hang on the chapel door, and Seraphine is reading them with you.\n"It's the smaller number," she says. "I checked. In that town it would have been thousands." A man in front of you turns round. He still has his finger on one of the names. "You could have ended it?" he asks.`
    : `Queen Seraphine had offered to burn {p} for you, a town that belongs to ${named(c)}, and you said no. Now she has been there, in a plain cloak, on market day. "It's all still there," she tells you. "The bakers, the children, all of it. I wanted to see it."\nBehind her one of your own lords has stopped in the doorway. Lord Garrick's land lies on that border, and nobody had told him. "You could have been rid of them for good?" he asks.`),
  options: [
    { id: 'tell', label: "Tell him that it's true", hint: 'He will tell everyone that you had the choice.',
      effects: [{ honor: 7 }, { commons: -5,
      why: "They wish that you had thought of your own people first." }, { lords: -5,
      why: "They would have burned the town, and slept well." }, { rel: 6, house: 'dravane',
      why: "You didn't hide what you had both decided." }], hidden: [{ flag: 'dragon_told' }],
      outcome: (S, c) => (fighting(S, c) ? `You tell him yes, it could have been over in one evening. He finds the place on the list again and shows it to you, so that you will have seen it. It's his brother. They shared one bed until they were grown.`
      : `You tell him yes. "So when they come and burn my villages," says Garrick, "I'm to tell my people that you felt sorry for that town." You say yes to that as well. He bows to you, lower than he ever has before.`),
      council: { whisperer: ["Many people won't understand it. The Queen won't forget that you said it aloud.", "He'll understand. He only has to think of that town, and everybody in it.", "He had never seen that town. He was thinking of his own people."] } },
    { id: 'deny', label: 'Tell him that he misheard', hint: 'It would be kinder. But Seraphine is standing next to you.',
      effects: [{ honor: -7 }, { lords: 4,
      why: "They still don't know what you turned down." }, { rel: -5, house: 'dravane' }],
      advocate: 'whisperer', outcome: `He apologizes and leaves. Seraphine doesn't look at you. "He heard me very well," she says. "I wanted people to know it. Somebody had a dragon, and said no." She has her horse saddled before supper.`,
      council: { whisperer: ["He'll believe it, because he wants to. The Queen won't like it.", "The Queen will be grateful. She doesn't want it talked about either.", "It was the one thing in her life with that dragon that she was proud of."] } },
    { id: 'ask', label: 'Ask her to burn it after all', hint: 'She said that she would, if you asked. Thousands of people live there.', effects: BURN, hidden: BURNT,
      outcome: `Seraphine takes a step back. She doesn't remind you that you had said no. "Then I need to know how many people live there," she says. "The exact number." Above you the roof tiles begin to rattle. The dragon has stood up.`,
      council: { marshal: ["It will be over by tonight. Nobody will ever look at you in the same way again.", "It's too late for that, {grace}. By now they'll be ready for him.", "You can get ready for an army. Nobody can get ready for a dragon."] } },
  ], long: true,
});

// ---------------------------------------------------------------------------------------- he comes
// What burns with it: the best thing they had. One building, whichever of these is there.
const BEST = ['farm', 'market', 'port', 'mine', 'workyard', 'granary', 'barracks', 'shrine', 'watchtower'];
const best = (S, p) => BEST.filter(b => S.prov && S.prov[p] && S.prov[p].b && S.prov[p].b[b] > 0)[0];
const DONE = 'This happened before you could answer.';
const LOSS = [{ pop: -3, p: 'ctx' }].concat(BEST.map(b => ({ raze: b, p: 'ctx', if: (S, c) => best(S, c.p) === b })), [{ grain: -14, scale: true }, { unrest: 14, p: 'ctx' }]).map(e => Object.assign({ why: DONE, done: true }, e));
const unsaid = S => ['peace', 'truce'].indexOf(status(S, 'dravane')) >= 0;
const WAR = { war: 'dravane', if: unsaid };
const MARK = PROVINCE_IDS.map(id => ({ flag: 'dragon_burned', v: id, if: (S, c) => c.p === id }))
  .concat([{ chronicle: 'The dragon of Dravane burned {p}, while people were sitting at supper.' }, { later: 'dragon_comes_after', in: 1 }]);
// at war she waits two seasons, unless you have taken something of hers
const driven = S => status(S, 'dravane') === 'war' && (S.t >= (S.houses.dravane.warT || 0) + 2 || (S.houses.dravane.flags || {}).lost !== undefined);
const scorned = S => !!flag(S, 'dragon_scorned') && S.t > seen(S, 'dragon_offer');
// In peace she lets him be seen first: nobody loses a town to her who has not been told a season before.
const loathes = S => status(S, 'dravane') === 'peace' && !bought(S) && from(S, 23, 4) && rel(S, 'dravane') <= -20 && !chose(S, 'dragon_offer');
// You pay her so that she leaves you alone, or her messenger is still waiting to hear whether you will.
function bought(S) { const x = S.houses.dravane; return x.dues > S.t || !!(x.flags || {}).demand; }
step(896, 'shadow', (S, ev) => {
  const p = !S.over && S.t <= 31 && !flag(S, 'dragon_shadow') && !flag(S, 'dragon_used') && !flag(S, 'dragon_burned') && loathes(S) && nest(S) && mine(S);
  if (!p) return;
  S.flags.dragon_shadow = S.t;
  const text = `Queen Seraphine's dragon circled over ${PROVINCES[p].name} for a whole afternoon, and then flew home. That was a warning: she can't stand you. Send her an envoy, before he comes back.`;
  tell(ev, text, 'bad', 'dravane'); ev[ev.length - 1].first = true; chron(S, text.split(' That was')[0], 'event');
});
const WHAT = { harrowdale: 'your farming valley', lastlight: 'your fort in the north' };
const DEAD = `wo thousand, eight hundred and seventy-one dead`;
// her letter about the night of the Feast is read first: she would hardly write so politely after this
const unread = S => S.t <= 14 && !!S.traitor && !!S.traitor.struck && S.traitor.seat === 'marshal' && !!flag(S, 'judged') && !chose(S, 'name_the_patron');
decision({
  id: 'dragon_comes', kind: 'story', title: 'The dragon burned your town', scene: 'burning', speaker: 'none', order: 2, urgent: true, long: true,
  trigger: (S, c) => (!c || !c.p || owns(S, c.p)) && S.t >= 11 && S.t <= 32 && !unread(S) && nest(S) && !flag(S, 'dragon_used') && !!mine(S) && (driven(S)
    || (unsaid(S) && !bought(S) && rel(S, 'dravane') < 0 && scorned(S)) || (loathes(S) && !!flag(S, 'dragon_shadow') && S.t > flag(S, 'dragon_shadow'))),
  setup: S => { const p = mine(S); return p ? { p } : null; },
  text: (S, c) => `Queen Seraphine's dragon has burned {p}, ${c && WHAT[c.p] ? WHAT[c.p] + ', ' : ''}while people there were sitting at supper. He flew over it once, turned, and came back, and then half of it was gone. The man who brings you the news can't hear any more. He is shouting it, and the whole hall hears him.\n` +
    (!unsaid(S) ? `You are at war with the Queen of Dravane, and this is how she fights.` : scorned(S) ? `You had called her a murderer in this hall, in front of your lords, and thrown her out.` : `She has hated you for a long time. She had let him circle over your land once before, as a warning, and nothing had changed.`)
    + ` None of your archers can reach a dragon. But you can answer her.`,
  options: [
    { id: 'terms', label: 'Ask her for peace', hint: 'It would soon be over. You would have to beg her for it.',
      effects: LOSS.concat([{ peace: 'dravane' }, { rel: 12, house: 'dravane', if: unsaid, why: "She had been hoping for that letter." }, { lords: -9,
      why: "They have never seen anyone of your house beg." }, { dread: -8 }]), hidden: MARK,
      advocate: 'chancellor', outcome: `Her answer comes the next evening, and it is yes. She doesn't want land or money. She only wants to know how many people were in {p}, as exactly as you can find out. At the bottom of the letter she has left an empty line for the number.`,
      council: { chancellor: ["She'll say yes. Your lords will never forget that we begged.", "She'll ask for half the kingdom. Nobody burns a town and wants nothing for it.", "She didn't want land. She had burned one town to make you write this letter."] } },
    { id: 'fields', label: 'Burn her farms', hint: 'Sixty riders with torches. Farmers live there, and her army eats their grain.',
      effects: LOSS.concat([WAR, { power: -4, house: 'dravane', why: 'Her army has nothing to eat, and many of them go home.' }, { dread: 6 }, { honor: -8 }, { manpower: -2, why: 'Half of your riders don\'t come back.' }]), hidden: MARK,
      advocate: 'marshal', outcome: `Thirty of the sixty riders come back. For three nights you can see the glow from your own tower. Before the year is over, hungry families from her side of the border stand at your gate and ask for bread. They don't know whose riders it was.`,
      council: { marshal: ["Her army will go hungry. But we'll lose a lot of riders doing it.", "They'll be in and out before anyone is awake. We won't lose a man.", "At night you can see sixty torches from very far away, and even better from above."] } },
    { id: 'people', label: 'Hang her people here', hint: 'Her envoy, three clerks, two grooms and a music teacher. Seven in all.',
      effects: LOSS.concat([WAR, { dread: 12 }, { lords: 5,
      why: "Somebody has paid for it, and they don't much care who." }, { honor: -14 }, { rel: -20, house: 'dravane',
      why: "She had known all seven of them by name." }]), hidden: MARK,
      outcome: `All seven of them hang before breakfast. Afterwards your clerks empty the envoy's desk. He had written to his Queen every day for a month, and kept copies of the letters. In every one of them he was begging her not to send the dragon.`,
      council: { whisperer: ["Your lords want blood. But we'll have hanged seven people who never burned anything.", "She'll think twice from now on. She has learned that we can hurt her, too.", "The envoy had been the only one at her court who begged her not to do it. Now he was dead."] } },
    { id: 'show', label: 'Send the dead to every court', hint: 'One coffin for each ruler. Their families would have to agree.',
      effects: LOSS.concat([WAR, { rel: 9, house: 'all',
      why: "Now they know what she could do to them." }, { rel: -14, house: 'dravane',
      why: "You have shown it to everyone she has to deal with." }, { commons: -6,
      why: "Those were people's fathers, and you sent them round the country in salt." }]), hidden: MARK,
      advocate: 'whisperer', outcome: `They travel in salt, each with a card that says the name and the trade: a baker, a midwife, a piper. At the first court the lid is lifted in the middle of dinner. Nobody finishes the meal. That same night their ruler writes to you.`,
      council: { whisperer: ["Every other house will be on our side. Our own people will hate what we did.", "They'll be so afraid of her that nobody will dare to write to us.", "Each of them has a town that could be the next one."] } },
  ],
});
const gone = (S, c) => (owns(S, c.p) ? null : 'The town isn\'t yours any more.');
decision({
  id: 'dragon_comes_after', kind: 'chain', title: (S, c) => (c.k === 'terms' ? 'The number on the empty line' : 'The Queen has counted your dead'), scene: 'ashes', speaker: 'dravane', long: true, cause: false,
  when: S => !!status(S, 'dravane'),
  text: (S, c) => `Queen Seraphine's dragon burned down half of {p}` + (owns(S, c.p) ? `, ${WHAT[c.p] || 'your town'}. ` : ` while it was still yours. `) + (c.k === 'people'
    ? `Then you hanged seven of her people. Now she has sent you a letter with their seven names in it. "I burned one town, so that I wouldn't have to burn two," she has written below them. "I still don't want to burn two."`
    : c.k === 'terms' ? `On the empty line in her letter you wrote the number: t${DEAD}. Now she has sent the letter back. "I burned one town," she has written below, "so that I wouldn't have to burn ten."`
      : `Now she has sent you a letter in her own hand. "T${DEAD}," it says. "I had them counted. I burned one town, so that I wouldn't have to burn ten."`) +
    `\nThe hundred and twenty-nine who got out alive are camping under your castle wall. They won't light a fire, and they won't sleep under a roof. ` + (owns(S, c.p) ? `They want to know what will become of their streets.` : `They want to know where they can go.`),
  options: [
    { id: 'build', label: 'Build their streets again', hint: 'It costs a fortune. Some of them will never go back.', req: gone,
      effects: [{ gold: -60, scale: true }, { mat: -12, scale: true }, { pop: 1, p: 'ctx', why: 'People from other towns move into the new houses.' }, { unrest: -14, p: 'ctx' }, { commons: 5, why: "You didn't give the town up." }], hidden: [{ flag: 'burned_rebuilt' }],
      advocate: 'chancellor', outcome: `By the end of the season there is one street. In every house they dug the cellar first, before there was a door or a window, and that's where they have put the table. If you rode through at supper time, you would think that nobody lived there.`,
      council: { chancellor: ["It will cost more than we have. Those who go back won't live as they did before.", "Give them a year, and you won't be able to tell that anything ever happened.", "The dragon had come while they were sitting at supper. None of them will ever forget that."] } },
    { id: 'plough', label: 'Turn the burned half into fields', hint: 'Ash makes good soil. Nobody will ever live in those streets again.', req: gone,
      effects: [{ grain: 30, scale: true }, { commons: -9,
      why: "They buried their cousins there, and now you grow barley on them." }, { honor: -5 }, { unrest: 6, p: 'seat', why: 'The people who came from there live under your castle wall, and they can\'t forget it.' }], hidden: [{ flag: 'burned_ploughed' }],
      outcome: `Half of the town becomes a field, and it bears the best harvest in the kingdom. The millers know where the grain comes from. They won't mix it with the rest. They grind it at night, all by itself. The bread goes to your soldiers. Nobody has told them.`,
      council: { chancellor: ["It will feed thousands. The people who come from there will never forgive us.", "Hungry people don't ask where their bread grew. They'll be glad of it.", "Everybody knew what that field had been. Even the millers didn't want to touch the grain."] } },
    { id: 'names', label: 'Send her all their names', hint: 'She only has a number. You would tell her who they were.',
      effects: [{ gold: -15, scale: true }, { honor: 6 }, { rel: 12, house: 'dravane', why: 'Nobody else had ever told her who they were.' }, { lords: -5,
      why: "They had wanted you to send an army, and you sent paper." }], hidden: [{ flag: 'sent_names' }],
      advocate: 'warden', outcome: `Five clerks write for a month. No answer comes. At last a driver who has been to Drakespire, her castle, tells you what she does with your list. Every night she sits on the roof with a lantern and reads the names aloud to the dragon.`,
      council: { warden: ["She'll read them, child, every one. It won't be easy for her after that.", "She'll throw the list into the fire, child. She has her number, and that's enough for her.", "She had wanted to know the number. Somebody who doesn't care doesn't ask."] } },
    { id: 'here', label: 'Give them a street in town', hint: 'They need bread, and your people will have to live next to them.',
      effects: [{ grain: -10, scale: true }, { pop: 0.13, p: 'seat' }, { unrest: 6, p: 'seat' }, { commons: 3,
      why: "You didn't leave them out there under the wall." }], hidden: [{ flag: 'burned_here' }],
      outcome: `They get a street on the edge of the town. At supper time they stand out in the road with their plates, far apart from each other, and watch the sky. By the end of the month their neighbours are doing it too, and they had never seen a dragon.`,
      council: { whisperer: ["They'll be fed. But they'll bring their fear with them, and others will catch it.", "Give them hot food and a warm bed, and in a week they'll be like everyone else.", "The dragon had come at supper time, and the roofs had burned first. They will never sit under one again."] } },
  ],
});

// ---------------------------------------------------------------------------------------- in the fog
const upThere = { unrest: 6, p: 'lastlight', why: 'The people at Lastlight, your fort in the north, hear about it and sleep badly.', if: S => owns(S, 'lastlight') };
decision({
  id: 'fog_report', kind: 'story', title: 'Nobody is born in Upper Garth', scene: 'council', speaker: 'chancellor', order: 40, aside: true,
  trigger: S => from(S, 6, 4) && S.t <= 11 && !revealed(S),
  text: `Upper Garth is a village in the far north, next to the Grey, the dead mist. Two hundred people live there. Four times a year it sends you a report: "Births, none. Deaths, none. We want for nothing." The last four were the same, word for word.\nThis one is wet, and it won't dry. The rider who fetched it met only the village clerk, who was very polite. There wasn't a fire burning in any of the houses.`,
  options: [
    { id: 'send', label: 'Send a man to live there', hint: 'For a month, to find out what is wrong. He has just got married.',
      effects: [{ gold: -15, scale: true }, { honor: 3, why: 'At last somebody wanted to know how those people are.' }],
      advocate: 'chancellor', outcome: `On the second day he writes that the village clerk is friendly, and never goes to bed. On the sixth day he writes that the house is very cold. Then the next report comes, on time. "Births, none. Deaths, none." It's in your man's handwriting. He never comes home again.`,
      council: { chancellor: ["He'll write to us. I don't think that we'll like what he finds there.", "He'll find a lazy clerk, who copies the same page every time. Nothing more.", "The clerk wasn't lazy. That village writes its report by itself, whoever holds the pen."] } },
    { id: 'ask', label: 'Ask how many are still alive', hint: 'In all these years nobody has ever asked them that.',
      effects: [{ keepers: -3,
      why: "The priests say that there are questions you shouldn't ask so close to the Grey." }, upThere],
      advocate: 'whisperer', outcome: `The next report comes, exactly on time. "Births, none. Deaths, none." You had left an empty space for the number of the living. In that place there is a hole in the paper, with ink all round it. Somebody had pressed down a pen until it went through.`,
      council: { whisperer: ["They answer every question, every time. I'm not sure that they can answer this one.", "They'll count, and they'll send us a number. Then we'll know what is going on.", "Somebody there had tried to write down a number, and couldn't."] } },
    { id: 'file', label: 'Put it away with the others', hint: 'The taxes came with it, complete and on time, as always.',
      effects: [{ gold: 25, scale: true, sure: true }, { honor: -5 }],
      outcome: `The taxes are right, down to the last penny. The boy who counts the coins has to stop again and again, to warm his hands. By evening he can't feel his fingertips. By the end of the week the doctor has taken off two of his fingers.`,
      council: { chancellor: ["We'll have the money. And in three months we'll get the same page again.", "It's a dull little village that pays its taxes. I wish that we had more of them.", "Those coins had been lying in a house where nobody had lit a fire for a year."] } },
  ],
});
decision({
  id: 'fog_ferry', kind: 'story', outside: true, title: 'The boat that crosses at night', scene: 'harbour', speaker: 'none', order: 40, aside: true,
  trigger: S => from(S, 11, 3) && S.t <= 16 && !revealed(S),
  text: `Every evening your ferryman ties up his boat on the south bank of the river. Every morning it is on the north bank, with coins on the bench, one fare for each passenger. Today it was fifty-two fares, and the boat holds twelve.\nSo somebody is rowing it back for the others. He ties the rope with a knot that only the ferryman's father ever used. They buried his father in the winter. "What should I do?" asks the ferryman.`,
  options: [
    { id: 'watch', label: 'Sit up with him tonight', hint: 'You would see who is rowing. He thinks that he knows.',
      effects: [{ honor: 4 }, { lords: -4,
      why: "They hear that you sit by the river at night and talk about dead men." }, { dread: 2 }], hidden: [{ flag: 'saw_ferry' }],
      outcome: `After midnight the ferryman's father comes down the path. He holds the boat steady while people climb in. None of them speaks. He rows across five times. Then he comes up the bank, puts the coins into his son's hand, and closes the fingers over them. His own are ice-cold.`,
      council: { warden: ["You'll see somebody who shouldn't be there, child. I can't tell you more than that.", "You'll see smugglers, child, and a ferryman who misses his father.", "Smugglers don't pay the fare, and nobody else ties a rope the way his father did."] } },
    { id: 'chain', label: 'Chain up the boat', hint: 'Then nobody can cross at night, whoever they are.',
      effects: [{ mat: -6 }, { commons: -4,
      why: "Everyone who lives by the river has seen those paths." }, { unrest: 5, p: 'seat' }],
      advocate: 'marshal', outcome: `The chain holds. In the morning the coins are lying in a row on the landing stage. Next to them many feet have trodden a path down the bank and into the water. There is another path on the north side, where they came out.`,
      council: { marshal: ["The boat will stay where it is. I can't promise you that they will.", "That river is deep, and as cold as death. Without a boat they'll stay on this side.", "The cold didn't trouble them. They walked across on the bottom."] } },
    { id: 'fares', label: 'Keep the money', hint: 'Fifty-two fares today. There were thirty yesterday.',
      effects: [{ gold: 30, scale: true, sure: true }, { honor: -6 }],
      advocate: 'chancellor', outcome: `Every morning the ferryman sends you the coins in a bucket, because they are too cold to hold. In the third week no bucket comes. The guard who goes down finds the boat on the north bank, with fifty-three fares on the bench. The ferryman's door is open.`,
      council: { chancellor: ["It's good money. But I'd like to know who is paying it, before we get used to it.", "They pay, and they bother nobody. It will come every morning, as sure as the sunrise.", "The fifty-third fare was the ferryman's own."] } },
  ],
});
decision({
  id: 'fog_seventh', kind: 'story', title: 'The seventh voice on the wall', scene: 'wall', speaker: 'none', order: 40, aside: true,
  trigger: S => from(S, 15, 3) && S.t <= 21 && owns(S, 'lastlight') && seen(S, 'fog_ferry') < S.t - 1,
  text: `Every night six guards stand on the wall at Lastlight, your fort in the north. Every hour the first one calls, "All's well!", then the next, and so on down to the sixth. For a month now a seventh voice has answered. It sounds friendly, and it comes out of the fog, where nobody is standing.\nLast night it didn't come from the fog. It came from behind them, in the village. The guards are asking for orders.`,
  options: [
    { id: 'search', label: 'Search every house tonight', hint: 'The whole village will wake up, and hear what you are looking for.',
      effects: [{ unrest: 8, p: 'lastlight',
      why: "Now everyone in the village knows who comes home at night." }, { honor: 3 }],
      advocate: 'marshal', outcome: `In the last house there is a bed that somebody has slept in, with frost on the sheet. It belongs to an old guard, says his wife. He died a month ago. She didn't like to tell anyone, because he still goes to work.`,
      council: { marshal: ["We'll find out whose voice it is. That village won't sleep well for a long time.", "It's a drunk who thinks that he's funny. We'll have him in a cell by morning.", "The dead man had stood on that wall for thirty years. He was only doing his work."] } },
    { id: 'silent', label: 'Forbid the calling', hint: 'Then no guard knows if the next one is still awake.',
      effects: [{ dread: 4 }, { lords: 3,
      why: "They are glad that somebody has given an order." }, { unrest: 7, p: 'lastlight', why: "All night they listen for it now." }],
      outcome: `On the hour the six guards stand there without a sound. The voice waits, for as long as six men would need. Then it calls, "All's well!" The sergeant sees the sixth guard open his mouth to answer, and puts a hand over it.`,
      council: { marshal: ["It won't stop because we stop. And the men will hate the silence.", "It only ever answers us. If nobody calls, it will have nothing to answer.", "It wasn't answering them. It was standing guard, like the other six."] } },
    { id: 'let', label: 'Let it have its turn', hint: 'The sergeant says that the men sleep better when they hear it.',
      effects: [{ unrest: -6, p: 'lastlight',
      why: "They call it the old man now, and wish it a good night." }, { keepers: -4,
      why: "The priests say that nobody should talk with the Grey." }],
      outcome: `The men get used to it. On the longest night of the year the first guard calls, and it goes down the line to the sixth, and then the seventh. Then there is an eighth, farther out, and another one beyond that. It goes on until it gets light.`,
      council: { warden: ["The men will get used to it, child. What worries me is who else might answer.", "It's one poor soul who can't rest, child. Let him call, and in a month he'll be quiet.", "That voice wasn't alone out there."] } },
  ],
});
decision({
  id: 'fog_passage', kind: 'story', outside: true, title: 'The house with the open doors', scene: 'waste', speaker: 'none', order: 40, aside: true, long: true,
  trigger: S => from(S, 19, 4) && S.t <= 26 && seen(S, 'fog_seventh') < S.t - 1,
  text: `A woman lets you into her house on the old north road. Both doors stand open, as always. At night the cold ones, the frozen people out of the Grey, walk in at the front and out at the back. If you shut a door they stand against it, and by morning everyone inside is frozen. Her mother died like that.\nThere is one more rule: never call one by name. Last night her husband saw an old friend walk past, and he did. It stopped and turned round. Now it's in her kitchen.`,
  options: [
    { id: 'kitchen', label: 'Go into the kitchen', hint: 'Her husband is sitting in there with it. He has been there all night.',
      effects: [{ honor: 5 }, { dread: 3 }, { lords: -4,
      why: "They have only one ruler, and you walked into that room." }], 
      outcome: `It stands behind a chair, and the wall is white with frost. They went to school together, says the husband. He can hardly keep his eyes open. So you sit down, and he has to tell you about that school until morning. Then it goes, and he lives.`,
      council: { warden: ["It won't hurt you, child. I'm afraid for the husband. He sat beside it all night.", "It will come at you as soon as you open that door, child. They hate us.", "It hadn't come to hurt anybody. It had stopped because somebody had called it by its name."] } },
    { id: 'move', label: 'Take them both away from there', hint: 'You would find them a room in town, and nail up both doors.',
      effects: [{ gold: -20, scale: true }, { commons: 3, why: "You got two people out of there alive." }, upThere],
      advocate: 'warden', outcome: `By noon the two of them are gone, and both doors are nailed up, with a beam across. By the end of the week the next house on the road is standing open, front and back. A man is carrying his chairs out of the way, to make room.`,
      council: { warden: ["You'll save those two, child. But the others won't stop walking because of a nailed door.", "Once that house is shut, child, they'll have no way through, and it will be over.", "The road was still there, and so was the next house."] } },
    { id: 'wall', label: 'Build a wall across the road', hint: 'Ten feet of stone. Three families live right next to it.',
      effects: [{ mat: -14, scale: true }, { lords: 4,
      why: "At last somebody is building something against the cold ones." }, { pop: -0.1, p: 'lastlight', if: S => owns(S, 'lastlight') }],
      advocate: 'marshal', outcome: `On Friday the wall is ten feet high. On Saturday there is frost on it, where they had stood against it all night. Mostly the frost reaches to a man's shoulder. In some places it only reaches to a child's. Nobody comes out of the three houses.`,
      council: { marshal: ["It will stop them there. I don't know what happens to whoever lives next to it.", "They'll come to the wall, turn round and go back where they came from. They don't think much.", "They had nowhere to go back to. So they stood there all night, and waited."] } },
  ],
});

// ---------------------------------------------------------------------------------------- what frightened people do
const afraid = (S, t) => S.t >= t && !!chose(S, 'act_three') && hostIn(S) >= 1;
// the largest of your towns that still is one; the fort if there is nothing else, and then the Row under your own hall
const other = S => held(S, 'player').filter(p => p !== 'cinderfell' && (p !== flag(S, 'dragon_burned') || !!flag(S, 'burned_rebuilt')) && (p !== 'lastlight' || !flag(S, 'stand')))
  .sort((a, b) => (a === 'lastlight') - (b === 'lastlight') || pop(S, b) - pop(S, a))[0] || (owns(S, 'cinderfell') ? 'cinderfell' : null);
const row = c => c.p === 'cinderfell';
decision({
  id: 'cough_town', kind: 'story', title: 'They threw out everyone who coughs', scene: 'snow', speaker: 'none', order: 40, aside: true, long: true,
  trigger: (S, c) => (!c || !c.p || owns(S, c.p)) && afraid(S, 30) && from(S, 30, 2) && !!other(S), setup: S => { const p = other(S); return p ? { p } : null; },
  text: (S, c) => `On Monday the people of ` + (row(c) ? `Tanners' Row, a poor street in your capital,` : `{p}, one of your towns,`) + ` threw out everyone who had a cough. They voted on it, by a show of hands, and barred the gate before dark. Now a hundred and sixty people are out in the cold.\nEveryone there is afraid of the red sleep. "I know that it doesn't begin with a cough," writes the man who runs the place, "but people wanted something done." He has sent you the list. The second name on it is his own mother's.`,
  options: [
    { id: 'gate', label: 'Break the gate open', hint: 'Your soldiers against your own people. Then the sick could go home.',
      effects: [{ honor: 7 }, { unrest: 14, p: 'ctx' }, { do: 'ready', k: 'host', n: -3, why: 'Your soldiers had to fight their own people.' }, { do: 'ready', k: 'folk', n: 4, why: 'A hundred people are home again.' }],
      advocate: 'warden', outcome: `It takes a battering ram, and two people die behind the gate. Of the hundred and sixty, fifty-three have frozen. The others walk to their own houses. In many of them another family is already sitting at the table.`,
      advice: { warden: "They were neighbours a week ago, child. They can't leave them lying out there." },
      council: { marshal: ["We'll get them in. But they'll fight us for that gate, and they won't forgive each other.", "They'll open it as soon as they see the soldiers. Nobody fights over a cough.", "They were much more afraid of the red sleep than of us."] } },
    { id: 'all', label: 'Do the same everywhere', hint: 'The bread would last longer. Every town would throw out those who cough.',
      effects: [{ do: 'ready', k: 'grain', n: 8, why: 'There are fewer people to feed.' }, { do: 'ready', k: 'folk', n: -4 }, { honor: -14 }, { dread: 8 }, { commons: -7, why: 'Now everybody is afraid of catching a cold.' }],
      advocate: 'chancellor', outcome: `By Sunday the order has been read out in every town. In Tallow Row, your poorest street, a man has a cough. His wife holds a pillow over his mouth while the guards go by. They stop under her window to talk. When they have gone, she can't wake him.`,
      council: { chancellor: ["The bread will last longer. People will do terrible things to hide a cough.", "It's hard, but it will keep the red sleep out, and people will thank us for it.", "The red sleep doesn't begin with a cough. Everybody knew that, and nobody was safer."] } },
    { id: 'here', label: (S, c) => (row(c) ? 'Take them into the keep' : 'Take them in here'), hint: 'You would feed and house them. Your people here are afraid of them too.',
      effects: [{ grain: -18, scale: true }, { do: 'ready', k: 'folk', n: 6 }, { unrest: 9, p: 'seat',
      why: "People here have started to listen at their neighbours' doors." }, { commons: -3,
      why: "They are afraid to sleep in the same town with them." }],
      outcome: `Your wagons bring in a hundred and seven of them. The other fifty-three had frozen by then. The old mother of the man who wrote to you asks if her son is well. He has a weak chest, she says. She always told him not to let anybody hear it.`,
      council: { warden: ["For some of them it will be too late, child. The others won't forget who took them in.", "They'll bring the red sleep in with them, child. By Friday it will be in every bed.", "They only had a cough. It was never anything else."] } },
  ],
});
decision({
  id: 'north_road', kind: 'story', title: 'The captain who shoots first', scene: 'hall', speaker: 'none', order: 40, aside: true,
  trigger: S => afraid(S, 31) && seen(S, 'cough_town') < S.t,
  text: `A mother is shouting at one of your captains. Her son was coming home on the north road at night. He called out twice. The captain's men shot him.\nThe captain guards that road against the cold ones, the frozen people who walk out of the Grey. Some of them call out, too. This month he has shot thirty people, he says, and only three were cold ones. "Tell me which ones, {grace}, and I'll only shoot those."`,
  options: [
    { id: 'hang', label: 'Hang the captain', hint: 'For twenty-seven innocent people. Somebody else must guard that road.',
      effects: [{ honor: 6 }, { commons: 7,
      why: "Everyone knew somebody who had been shot on that road." }, { do: 'ready', k: 'walls', n: -4 }, { do: 'ready', k: 'host', n: -3 }],
      outcome: `He opens his collar for the rope himself. After that his men let everyone come up to the fire and speak. They do it for a week. On the eighth morning there is no signal from the post. The fire is out, and they are all sitting round it, frozen.`,
      council: { marshal: ["People will be glad to see it. But the next man on that road will wait too long.", "The next one will look first and shoot afterwards. The road will be just as safe.", "In the dark you have to let them come close before you can see what they are."] } },
    { id: 'write', label: 'Order him to go on', hint: 'In writing. From now on every one of them is your doing, not his.',
      effects: [{ do: 'ready', k: 'walls', n: 7 }, { dread: 9 }, { honor: -12 }, { commons: -7,
      why: "They don't dare to visit each other after dark." }], hidden: [{ flag: 'road_order' }],
      advocate: 'marshal', outcome: `He has the order read out to his men. He doesn't send you numbers any more. For everyone they shoot they push a stake into the ground beside the road, and at first they write a name on it. From your north tower it looks like a hedge.`,
      council: { marshal: ["No cold one will get past him. Not many others will, either.", "He'll be more careful, now that your name is on it.", "He had only been careful because he would have to answer for it."] } },
    { id: 'rope', label: 'Make everyone say their name', hint: 'A rope across the road, and a bell. Your men wait for an answer.',
      effects: [{ mat: -6 }, { do: 'ready', k: 'walls', n: 3 }, { do: 'ready', k: 'folk', n: 3 }, { lords: -4,
      why: "They wanted that road closed, not a bell on it." }],
      advocate: 'whisperer', outcome: `It works. In the first month twenty-six people ring the bell, say who they are, and come home alive. The twenty-seventh is a man with a stammer. He holds on to the rope with both hands. He had almost got his name out when they shot him.`,
      council: { whisperer: ["It will save nearly all of them. I can't promise you that it will save everybody.", "The cold ones will learn it. They'll ring the bell, and say some name that they have heard.", "They call out to people. But not one of them has ever answered a question."] } },
  ],
});
decision({
  id: 'gate_prices', kind: 'story', title: 'He sells places in your castle', scene: 'wall', speaker: 'none', order: 40, aside: true,
  trigger: S => afraid(S, 32) && seen(S, 'north_road') < S.t,
  text: `The cold ones are coming, and everyone wants to be inside your walls. There isn't room for all of them. Now you learn that your gate sergeant has been selling the places. His prices are written on the door in chalk: three hundred for a room in the castle, five for a place in the yard.\nHe gives receipts, and he has sold the castle twice over. Outside, in the wind, stand two hundred people who don't have five.`,
  options: [
    { id: 'hang', label: 'Hang him on his own door', hint: 'Then you must decide what his receipts are worth.',
      effects: [{ honor: 5 }, { commons: 6,
      why: "They had watched him let the rich in first." }, { lords: -9,
      why: "They had bought the best rooms from him." }, { do: 'ready', k: 'folk', n: 4 }],
      advocate: 'marshal', outcome: `By noon those who have paid are coming in past him, holding out their receipts, and ask you if they still count. One woman has paid for a place in the yard. Her receipt says two people. She has a daughter by each hand, and she asks you which two.`,
      council: { marshal: ["The people will be glad to see it. Those who paid him the most won't be.", "Everybody will cheer. Nobody in this castle likes a thief.", "It was your lords who had bought the rooms. Now they didn't know if they still had them."] } },
    { id: 'sell', label: 'Sell the places yourself', hint: 'The gold would buy bread for everyone who is inside.',
      effects: [{ gold: 130, scale: true, sure: true }, { do: 'ready', k: 'grain', n: 5 }, { do: 'ready', k: 'folk', n: -6 }, { honor: -12 }, { commons: -10, why: "They can hear them through the wall." }],
      advocate: 'chancellor', outcome: `You double the prices, and they are paid. The two hundred don't go away. They have nowhere to go. They sit close together against the outside of your wall, out of the wind. Every morning there are fewer of them, and the others move up.`,
      council: { chancellor: ["It will buy bread for everyone inside. Nobody will forget who was left outside.", "Those who can't pay will find another place. People always do.", "There was no other wall that they could reach on foot."] } },
    { id: 'lots', label: 'Draw lots for the places', hint: 'White beans and black ones, in a helmet. Your lords must draw as well.',
      effects: [{ commons: 6,
      why: "For once a lord had no better chance than they had." }, { lords: -10,
      why: "They had to stand in line with their own servants, and some of them drew black." }, { do: 'ready', k: 'folk', n: 5 }, { gold: -15, why: 'You give their money back to those who had paid.' }], hidden: [{ flag: 'drew_lots' }],
      advocate: 'whisperer', outcome: `It's done outside the gate, in front of everyone. An old man draws a white bean and puts it into the hand of the girl behind him. Her father takes it away from her. He goes in through the gate with it, and doesn't turn round.`,
      council: { whisperer: ["People will accept a bean. Your lords won't forgive you for it.", "Everyone will find it fair, even your lords. A bean doesn't know who you are.", "That was what your lords didn't like about the bean."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the last evening
wall({ who: 'The one who was away', when: S => !!flag(S, 'dragon_used'), text: 'A man on the east stairs comes from the town that you had burned. He was visiting his sister that day.' });
wall({ who: 'Nightjar', when: S => !!flag(S, 'dragon_sworn') && nest(S) && status(S, 'dravane') !== 'war', text: 'The dragon is lying on your roof, looking north. You swore never to use him, and nobody has asked you to.' });
wall({ who: 'The short paper', when: S => !!flag(S, 'dragon_order') && nest(S) && status(S, 'dravane') !== 'war', text: 'Seraphine has the paper on which you agreed how many people her dragon may kill. Tonight she is reading it again.' });
wall({ who: 'The street by the tannery', when: S => !!flag(S, 'burned_here'), text: 'The people from the town that the dragon burned have come. Everyone else watches the road. They watch the sky.' });
wall({ who: 'The cellar people', when: S => !!flag(S, 'burned_rebuilt'), text: 'The people whose burned streets you built again have put tables in your cellars. They have left places for strangers.' });
wall({ who: 'The empty street', when: S => !!flag(S, 'burned_ploughed'), text: 'Some have brought their own bread. They come from the town whose streets you turned into fields, and they won\'t eat yours.' });
wall({ who: 'The seventh', when: S => !!chose(S, 'fog_seventh'), text: "The first guard calls, \"All's well!\", and it goes along the wall. Everyone waits for the extra voice. Tonight it doesn't come." });
wall({ who: 'The ferryman', when: S => !!flag(S, 'saw_ferry'), text: 'The ferryman is holding the lantern at the north gate. He is looking for his father, who rows the dead.' });
wall({ who: 'The captain', when: S => !!flag(S, 'road_order'), text: 'The captain from the north road has your order to shoot in his coat. He asks if there is a new one.' });
wall({ who: 'The father', when: S => !!flag(S, 'drew_lots'), text: 'One man stands alone by the kitchens. He came in with the white bean that his daughter had been given.' });
