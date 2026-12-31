// What a dragon is for, and what is in the fog. Nightjar at war, on one side or the other; four things in the Grey before anyone
// understands it; three from the last two years. There is no joke in this file. Spoilers throughout.
import { decision, wall } from '../events.js';
import { PROVINCES, PROVINCE_IDS, SEAT_OF } from '../data/provinces.js';
import { HOUSES } from '../data/ids.js';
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

// ---------------------------------------------------------------------------------------- she offers
const BURN = [{ peace: 'ctx', if: fighting }, { gold: 90, scale: true, if: (S, c) => !fighting(S, c) }, { power: -6, house: 'ctx' }, { pop: -3, p: 'ctx' }, { rel: -30, house: 'ctx' },
  { dread: 14 }, { honor: -12, if: (S, c) => status(S, c.h) !== 'pact' }, { honor: -18, if: (S, c) => status(S, c.h) === 'pact' }, { commons: -8 }];
const BURNT = [{ flag: 'dragon_used' }, { unflag: 'dragon_refused' }, { chronicle: 'The dragon was sent to {p}, at the crown\'s asking. The annalist was not told how many.' }, { later: 'dragon_field', in: 0 }];
decision({
  id: 'dragon_offer', kind: 'story', title: 'By supper', scene: 'council', speaker: 'dravane', order: 14,
  trigger: S => S.t >= 16 && S.t <= 30 && nest(S) && !flag(S, 'dragon_burned') && !!foe(S) && (friend(S) || (S.t >= 24 && status(S, 'dravane') === 'peace' && rel(S, 'dravane') > -20)),
  setup: target,
  text: (S, c) => (!friend(S) ? `Queen Seraphine owes you nothing, and says so. She has come about {h}. `
    : fighting(S, c) ? `Queen Seraphine has read your lists from the war with {h}. `
    : status(S, c.h) === 'pact' ? `You have a pact with {h}. Queen Seraphine has marked what it leaves out. `
      : `Queen Seraphine has counted what {h} could send against you, horse by horse. `) +
    `She waits until the doors are shut. "I can ${fighting(S, c) ? 'end it' : 'settle them'} by supper," she says. "One town. {p}." Her hands are flat on the table. "Nightjar hasn't done it since my grandmother's day. I was made to learn what it is. I don't want to. If you ask me, I will."`,
  options: [
    { id: 'ask', label: 'Ask her', hint: 'She won\'t make you say it twice.', effects: BURN, hidden: BURNT,
      advocate: 'marshal', advice: { marshal: 'One town, {grace}, and my lads come home. I\'m not proud of it. I\'d ask.' },
      outcome: `She asks how many people live there. You tell her, roughly. "No," says Seraphine. "How many." A clerk is sent for. She writes it on the inside of her wrist, and goes out to the dragon. He gets up slowly, because he's cold.` },
    { id: 'no', label: 'Tell her no', hint: S => (foe(S) && status(S, foe(S)) === 'war' ? 'Then it is your own people, a few at a time.' : 'Your lords will hear that you were offered it.'),
      effects: [{ loseMen: 0.1, if: fighting }, { lords: -6 }, { honor: 6 }, { rel: 8, house: 'dravane' }], hidden: [{ flag: 'dragon_refused' }, { later: 'dragon_refused', in: 2 }],
      advocate: 'chancellor', advice: { chancellor: 'A war can be paid for. I have never found which column that would go in.' },
      outcome: `"Right," says Seraphine. "Good." She eats everything that is on the table, standing up. Then she goes out to him. You can hear her through the door, telling him that he isn't wanted, over and over, in the voice that one uses to a horse.` },
    { id: 'scorn', label: 'Send them both away', hint: 'In front of your lords. They hate that animal.',
      effects: [{ loseMen: 0.1, if: fighting }, { lords: 5 }, { commons: 4 }, { rel: -28, house: 'dravane' }], hidden: [{ flag: 'dragon_refused' }, { flag: 'dragon_scorned' }],
      outcome: `You say what she is, with the doors open. Your lords enjoy it. She hears it to the end. "I've been called that before," says Seraphine, "by people who then asked me." By evening there's nothing on your wall but the place where he lay.` },
  ],
});
decision({
  id: 'dragon_field', kind: 'chain', title: 'To look at him', scene: 'ashes', speaker: 'none', order: 0, urgent: true, cause: false,
  text: (S, c) => `You go to see. They had come out ${c.p === 'drownedfens' ? 'on to the walkways' : 'into the street'} to look at him. They had never seen a dragon, and they hadn't been told not to. It was a fine evening, and the sun was low. Most of them have one arm up, bent at the elbow. They were shading their eyes.`,
  options: [
    { id: 'walk', label: 'Walk to the other end', hint: 'You said that you would see it.',
      effects: [{ honor: 5 }, { lords: -4 }], hidden: [{ later: 'dragon_after', in: 2 }],
      outcome: `It ends at a gate, and past that there's a field with cows in it that nothing has happened to. One of them comes over to you. Then you have to go back, and there is only the one way.` },
    { id: 'bury', label: 'Have them buried', hint: 'Your own men will have to do it.',
      effects: [{ gold: -30, scale: true }, { commons: 4 }, { manpower: -2 }], hidden: [{ later: 'dragon_after', in: 2 }],
      advocate: 'warden', advice: { warden: 'You put them in the ground, child. Each one. By hand, not with a cart.' },
      outcome: `It takes two companies eight days. The arms won't go down, so {marshal} has the graves dug wider. The men get double pay for it. At the end of the month most of it is still on the paymaster's table.` },
    { id: 'leave', label: 'Leave it as it is', hint: 'Let them send someone to see it.',
      effects: [{ dread: 7 }, { honor: -6 }, { power: -2, house: 'ctx' }], hidden: [{ later: 'dragon_after', in: 2 }],
      advocate: 'marshal', advice: { marshal: 'If it has to have been done, {grace}, let it only have to be done once.' },
      outcome: `They send one rider. His horse won't go in, so he ties it up and does it on foot. He starts at noon, and it's nearly dark when he comes out at the other end. He doesn't ask for terms. He asks where to sign.` },
  ],
});
decision({
  id: 'dragon_after', kind: 'chain', title: 'She has the number', scene: 'drake', speaker: 'dravane', long: true, cause: false,
  when: S => nest(S) && status(S, 'dravane') !== 'war',
  text: `"Two thousand, eight hundred and seventy-one," says Seraphine. You hadn't asked. She has it by streets. Nightjar won't come down in your yard any more. He stays up on the roof, with his back to the town, and she can't get him to eat. When you ride through your own villages now no one comes out into the street. "We have to settle whether I would do it again," says the Queen.`,
  options: [
    { id: 'swear', label: 'Swear that you won\'t ask', hint: 'Whoever comes, and however many.',
      effects: [{ honor: 8 }, { commons: 6 }, { dread: -8 }, { rel: 8, house: 'dravane' }, { lords: -5 }], hidden: [{ flag: 'dragon_sworn' }],
      advocate: 'warden', advice: { warden: 'Swear it, and swear it out loud, and then be held to it.' },
      outcome: `You do it on the roof, each with a hand on him, because she says that he ought to hear it. When it's her turn she gets as far as "never", and has to start again. By the end he has stopped shivering.` },
    { id: 'order', label: 'Write down when', hint: 'So that neither of you has to decide it at night.',
      effects: [{ dread: 6 }, { do: 'ready', k: 'host', n: 5 }, { commons: -6 }], hidden: [{ flag: 'dragon_order' }],
      advocate: 'whisperer', advice: { whisperer: 'It will come up again, {grace}. Better a rule than a bad evening.' },
      outcome: `It is a short paper. It says who may ask, and what for. There's a space for how many it may be. Seraphine fills that in, and turns it round for you. {chancellor} locks it away with the treaties, and hasn't read it.` },
    { id: 'nothing', label: 'Say nothing', hint: 'She will take that as an answer.',
      effects: [{ lords: 5 }, { rel: -8, house: 'dravane' }, { dread: 3 }], hidden: [{ flag: 'dragon_unsaid' }],
      outcome: `She waits, and then she says, "I see." A month later, on the day, a card comes from Drakespire. It has the number on it, in her own hand, and that is all. One comes the month after. They are always on the right day.` },
  ],
});
decision({
  id: 'dragon_refused', kind: 'chain', title: 'The smaller number', scene: 'hall', speaker: 'dravane', cause: false,
  setup: (S, c) => {
    if (!nest(S) || status(S, 'dravane') === 'war' || !status(S, c.h)) return null;
    const p = held(S, c.h).indexOf(c.p) >= 0 ? c.p : town(S, c.h);
    return p ? { p } : null;
  },
  text: (S, c) => (fighting(S, c)
    ? `There are a hundred and ninety names on the chapel door, from the war with {h}. "It's the smaller number," says Seraphine. "I checked. I wanted you to know that I'd checked." She has got hold of your sleeve, and hasn't noticed. Behind her a man has turned round from the list, with his finger still on one of the names. He heard.`
    : `Queen Seraphine has been to {p}, by road, in a plain cloak, on market day. She walked it from one end to the other. "It's all there," she says. She has got hold of your sleeve, and hasn't noticed. Behind her Lord Garrick has stopped in the doorway. His land is on that side. He hadn't heard that you were ever offered it.`),
  options: [
    { id: 'tell', label: 'Tell him that it\'s true', hint: 'He will tell all the others.',
      effects: [{ honor: 7 }, { commons: -5 }, { lords: -5 }, { rel: 6, house: 'dravane' }], hidden: [{ flag: 'dragon_told' }],
      outcome: (S, c) => (fighting(S, c) ? `"It'd have been over," he says. Yes, you tell him. He finds the place on the list again, and shows you, so that you'll have seen it. It's his brother. They had the one bed between them until they were grown.`
        : `"So when they come," says Garrick, "and it's my people, I'm to say that you could have stopped it, and that you thought of theirs." Yes, you tell him. He bows to you, lower than he ever has.`) },
    { id: 'deny', label: 'Say that he misheard', hint: 'It would be kinder. She is standing there.',
      effects: [{ honor: -7 }, { lords: 4 }, { rel: -5, house: 'dravane' }],
      advocate: 'whisperer', advice: { whisperer: 'There is no form of that sentence which it will help him to have heard, {grace}.' },
      outcome: `He begs your pardon, and goes. Seraphine takes her hand off your sleeve. "It wasn't his mistake," she says. "I'd have liked it to be known that one of us once said no." She sounds as she did on the day that you met.` },
    { id: 'ask', label: 'Ask her, after all', hint: 'She will do it. She said so.', effects: BURN, hidden: BURNT,
      outcome: `She takes her hand away, and puts it behind her. She doesn't remind you that you had said no. "I shall want to know how many live there," says Seraphine. "Not roughly." Above you, along the roof, the tiles have started to move.` },
  ],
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
  .concat([{ chronicle: 'The dragon of Dravane burned {p}. It was supper time.' }, { later: 'dragon_comes_after', in: 1 }]);
// at war she waits two seasons, unless you have taken something of hers
const driven = S => status(S, 'dravane') === 'war' && (S.t >= (S.houses.dravane.warT || 0) + 2 || (S.houses.dravane.flags || {}).lost !== undefined);
const scorned = S => !!flag(S, 'dragon_scorned') && S.t > seen(S, 'dragon_offer');
decision({
  id: 'dragon_comes', kind: 'story', title: 'Supper time', scene: 'burning', speaker: 'none', order: 2, urgent: true, long: true,
  trigger: (S, c) => (!c || !c.p || owns(S, c.p)) && S.t >= 11 && S.t <= 32 && nest(S) && !flag(S, 'dragon_used') && !!mine(S) && (driven(S)
    || (unsaid(S) && rel(S, 'dravane') < 0 && scorned(S)) || (status(S, 'dravane') === 'peace' && from(S, 23, 4) && rel(S, 'dravane') <= -20 && !chose(S, 'dragon_offer'))),
  setup: S => { const p = mine(S); return p ? { p } : null; },
  text: S => `{p} burned in the time that it takes to say grace. They had just sat down. He came over it once, and turned, and came back. The man who has ridden here to tell you can't hear any more, so he is shouting it, and the whole hall knows when you do. On Saturday they were singing in here about Queen Seraphine's pet dragon. It has a chorus. ` +
    (!unsaid(S) ? `` : scorned(S) ? `She had stood in this room, and you had sent her out of it.` : `She had written to you three times. The letters are in a tray.`),
  options: [
    { id: 'terms', label: 'Ask her for terms', hint: 'It would be over, and everyone would know why.',
      effects: LOSS.concat([{ peace: 'dravane' }, { rel: 12, house: 'dravane', if: unsaid }, { lords: -9 }, { dread: -8 }]), hidden: MARK,
      advocate: 'chancellor', advice: { chancellor: 'Tonight, {grace}. I have the pen here. He could be over this house by breakfast.' },
      outcome: `Her answer is there by the next evening. Yes. She doesn't ask for land, or money. She would be obliged for the number, as near as you can get it, by the end of the month. She has left a line for it.` },
    { id: 'fields', label: 'Burn her farms', hint: 'Sixty riders, with pitch. It would be a hungry winter there.',
      effects: LOSS.concat([WAR, { power: -4, house: 'dravane' }, { dread: 6 }, { honor: -8 }, { manpower: -2 }]), hidden: MARK,
      advocate: 'marshal', advice: { marshal: 'I can\'t reach him. I can reach what she feeds her army on.' },
      outcome: `Half of the riders come back. You can see the glow from your own tower for three nights. Before the year's out there are families from her side of the border at your gate, asking for bread. They don't know whose riders it was.` },
    { id: 'people', label: 'Hang her people here', hint: 'An envoy, three clerks, two grooms, a music master.',
      effects: LOSS.concat([WAR, { dread: 12 }, { lords: 5 }, { honor: -14 }, { rel: -20, house: 'dravane' }]), hidden: MARK,
      outcome: `It's done in the yard before breakfast, all seven. Afterwards they clear out the envoy's desk. He had been writing to her every day for a month, and had kept copies. He was asking her not to send the dragon.` },
    { id: 'show', label: 'Send out the dead', hint: 'One to each court, by cart. Their families would have to agree.',
      effects: LOSS.concat([WAR, { rel: 9, house: 'all' }, { rel: -14, house: 'dravane' }, { commons: -6 }]), hidden: MARK,
      advocate: 'whisperer', advice: { whisperer: 'They have all sung that song, {grace}. Let them have the last verse.' },
      outcome: `They go in salt, with the name and the trade on a card. At the first court the lid is taken off at dinner, before anyone has asked what it is. They had the song there, too. You're told that they don't sing it now.` },
  ],
});
const gone = (S, c) => (owns(S, c.p) ? null : 'The place isn\'t yours any more.');
decision({
  id: 'dragon_comes_after', kind: 'chain', title: 'In her own hand', scene: 'waste', speaker: 'dravane', long: true, cause: false,
  when: S => !!status(S, 'dravane'),
  text: (S, c) => (c.k === 'people'
    ? `A letter from Drakespire. It is seven names, with their ages. "I did {p} once, so that I should not have to do it twice," she has put underneath. "I have not changed my mind yet." `
    : `A letter from Drakespire, in her own hand. "Two thousand, eight hundred and seventy-one. I have had it checked. I did it once, so that I should not have to do it twice." `) +
    `What is left of {p} is camped under your wall. They won't light a fire, and they won't sleep under a roof. ` + (owns(S, c.p) ? `They have asked what you mean to do with the place.` : `They have asked where they are to go.`),
  options: [
    { id: 'build', label: 'Build it again', hint: 'Some of them won\'t go back.', req: gone,
      effects: [{ gold: -60, scale: true }, { mat: -12, scale: true }, { pop: 1, p: 'ctx' }, { unrest: -14, p: 'ctx' }, { commons: 5 }], hidden: [{ flag: 'burned_rebuilt' }],
      advocate: 'chancellor', advice: { chancellor: 'Build it. It is more than we have. A gap in the map is dearer still.' },
      outcome: `There's one street up by the end of the season. In every house they dug the cellar first, before there was a door or a window, and that's where the table is. At supper time you could ride through and think that it was empty.` },
    { id: 'plough', label: 'Plough it in', hint: 'It has been well burned. It would bear.', req: gone,
      effects: [{ grain: 30, scale: true }, { commons: -9 }, { honor: -5 }, { unrest: 6, p: 'ctx' }], hidden: [{ flag: 'burned_ploughed' }],
      outcome: `It's the finest crop in the March. The millers know where it's from, and they won't have it in with the rest, so it's ground by itself, at night. It goes to the garrison. They haven't been told.` },
    { id: 'names', label: 'Send her the names', hint: 'She has only asked for the number.',
      effects: [{ gold: -15, scale: true }, { honor: 6 }, { rel: 12, house: 'dravane' }, { lords: -5 }], hidden: [{ flag: 'sent_names' }],
      advocate: 'warden', advice: { warden: 'A number\'s a thing you can carry. Make her take them one at a time.' },
      outcome: `It takes five clerks a month. You get no answer. In the end a carter who has been to Drakespire tells you that she's up on the roof there every night, with a lantern and a heap of paper, reading aloud to the dragon.` },
    { id: 'here', label: 'Find them rooms in town', hint: 'They would have to be got through the door.',
      effects: [{ grain: -10, scale: true }, { pop: 0.5, p: 'seat' }, { unrest: 6, p: 'seat' }, { commons: 3 }], hidden: [{ flag: 'burned_here' }],
      outcome: `They're given a street by the tannery. At supper time they come out and stand in the road, apart from one another, with their plates in their hands, watching the sky. By the end of the month the rest of the street is doing it.` },
  ],
});

// ---------------------------------------------------------------------------------------- in the fog
const upThere = { unrest: 6, p: 'lastlight', if: S => owns(S, 'lastlight') };
decision({
  id: 'fog_report', kind: 'story', title: 'Births, none', scene: 'council', speaker: 'chancellor', order: 40, aside: true,
  trigger: S => from(S, 6, 4) && S.t <= 11 && !revealed(S),
  text: `"Upper Garth, for the quarter. Births, none. Deaths, none. Barley, as last year. All quiet here. We want for nothing." It came on the right day. So did the last three, says {chancellor}, the same to the word. This one is wet, and won't dry. The clerk gave it to the rider himself, at the door. You could see your breath in there.`,
  options: [
    { id: 'send', label: 'Send a man to stay', hint: 'For a month. He is newly married.',
      effects: [{ gold: -15, scale: true }, { manpower: -1 }, { honor: 3 }],
      advocate: 'chancellor', advice: { chancellor: 'My youngest clerk is steady. He would sit up with it, and write to me.' },
      outcome: `He writes on the second day that the clerk is civil, and doesn't go to bed. He writes on the sixth that it's a cold house. Then the quarter's report comes, on the right day. Births, none. Deaths, none. It's in his handwriting.` },
    { id: 'ask', label: 'Ask how many are living', hint: 'There is no line for that on the form.',
      effects: [{ keepers: -3 }, upThere],
      advocate: 'whisperer', advice: { whisperer: 'He has answered every question that he was asked. Ask him another.' },
      outcome: `It comes back on the right day. Births, none. Deaths, none. Where you had left a space for the living there's a small hole, with ink all round it. A pen has been held there, pressed down, until it went through.` },
    { id: 'file', label: 'File it with the others', hint: 'The tax comes with it. It has never been short.',
      effects: [{ gold: 25, scale: true }, { honor: -5 }],
      outcome: `The tax is right to the penny. The boy who counts it has to keep stopping, to put his hands under his arms. By the evening he can't feel the ends of his fingers. By the end of the week they've taken off two.` },
  ],
});
decision({
  id: 'fog_ferry', kind: 'story', title: 'The right money', scene: 'harbour', speaker: 'none', order: 40, aside: true,
  trigger: S => from(S, 11, 3) && S.t <= 16 && !revealed(S),
  text: `At night the ferryman ties up on the south bank. In the morning the boat is on the north one, with the fares laid out along the bench. It was three at first. Today it's fifty-two. The boat holds twelve. "So he's been bringing it back for the rest of them," says the ferryman. He shows you the rope. It's his father's knot.`,
  options: [
    { id: 'watch', label: 'Sit up with him', hint: 'They buried his father in the winter.',
      effects: [{ honor: 4 }, { lords: -4 }, { dread: 2 }], hidden: [{ flag: 'saw_ferry' }],
      outcome: `He comes down the path after midnight, and holds the boat steady while they get in. It takes five crossings. He's a better oar than his son. When the last are over he comes up the bank to you, and holds out his hand.` },
    { id: 'chain', label: 'Chain up the boat', hint: 'Then they will have to stay on this side.',
      effects: [{ mat: -6 }, { commons: -4 }, { unrest: 5, p: 'seat' }],
      advocate: 'marshal', advice: { marshal: 'I don\'t know who they are, {grace}. I\'d want them stopped until I did.' },
      outcome: `The chain holds. In the morning the fares are on the landing stage instead, in a row. Beside it there's a path trodden down the bank into the water. It hadn't been there before. There's another on the north side, coming out.` },
    { id: 'fares', label: 'Take the money', hint: 'Fifty-two today. There were thirty yesterday.',
      effects: [{ gold: 30, scale: true }, { honor: -6 }],
      advocate: 'chancellor', advice: { chancellor: 'They pay, {grace}. I\'ve people sitting in this town, warm, who don\'t.' },
      outcome: `He sends it up every morning in a bucket, since it can't be held. In the third week it stops. The guard who goes down finds the boat on the north bank, and the bench full. There are fifty-three. The ferryman's door is open.` },
  ],
});
decision({
  id: 'fog_seventh', kind: 'story', title: 'All\'s well', scene: 'wall', speaker: 'none', order: 40, aside: true,
  trigger: S => from(S, 15, 3) && S.t <= 21 && owns(S, 'lastlight') && seen(S, 'fog_ferry') < S.t - 1,
  text: `There are six posts on the wall at Lastlight. On the hour the first man calls that all's well, and the next takes it up, and so to the sixth. For a month there has been a seventh. It comes out of the fog, after the last man, in an ordinary voice. Last night it came from behind them, in the village.`,
  options: [
    { id: 'search', label: 'Search the village', hint: 'Every house, tonight. They will all know why.',
      effects: [{ unrest: 8, p: 'lastlight' }, { honor: 3 }],
      advocate: 'marshal', advice: { marshal: 'Every bed, every loft. I want to see his face, whoever he is.' },
      outcome: `In the last house there's a bed that has been slept in, with frost on the sheet. He was a sentry for thirty years, his wife says. He died three weeks ago. She hadn't liked to tell anyone, because he still goes to work.` },
    { id: 'silent', label: 'Stop the calling', hint: 'They won\'t know if the next man is awake.',
      effects: [{ dread: 4 }, { lords: 3 }, { unrest: 7, p: 'lastlight' }],
      outcome: `On the hour the six of them stand there and don't make a sound. It waits, for as long as six men would take. Then it calls. The sergeant sees the sixth man open his mouth, and puts a hand over it.` },
    { id: 'let', label: 'Let it have its turn', hint: 'The sergeant says they sleep better for it.',
      effects: [{ unrest: -6, p: 'lastlight' }, { keepers: -4 }],
      outcome: `They get used to it. On the longest watch of the year the first man calls, and it goes down the six of them, and the seventh. Then there's one farther off, and one beyond that. It goes on, getting fainter, until it's light.` },
  ],
});
decision({
  id: 'fog_passage', kind: 'story', title: 'Keep to the left', scene: 'waste', speaker: 'none', order: 40, aside: true, long: true,
  trigger: S => from(S, 19, 4) && S.t <= 26 && seen(S, 'fog_seventh') < S.t - 1,
  text: `Come in quickly, she says, and keep to the left. The house stands across the old north road, and both its doors are open, front and back, in any weather. After dark you stay out of the passage. If you shut a door they stand against it, and by morning the cold has come through. That's how she lost her mother. And if you see one you know, you never say the name. Her husband did. It stopped, and turned round. It's in the kitchen.`,
  options: [
    { id: 'kitchen', label: 'Go into the kitchen', hint: 'Her husband is in there with it.',
      effects: [{ honor: 5 }, { dread: 3 }, { lords: -4 }], 
      outcome: `It's standing with one hand on the back of a chair. There's frost up the wall behind it. Her husband sits across the table. They were at school together, he says, and he doesn't like to leave it alone. He's smiling. His cheeks are red.` },
    { id: 'move', label: 'Move her into town', hint: 'And nail up both the doors.',
      effects: [{ gold: -20, scale: true }, { commons: 3 }, upThere],
      advocate: 'warden', advice: { warden: 'Get her out, child. Tonight. Leave the bedding, leave everything.' },
      outcome: `She's out by noon. The doors are nailed, with a beam across. By the end of the week the house next to it is standing open, front and back. There's a man in the passage, carrying out the chairs, to leave it clear.` },
    { id: 'wall', label: 'Wall off the road', hint: 'There are three houses close up against it.',
      effects: [{ mat: -14, scale: true }, { lords: 4 }, { pop: -0.1, p: 'lastlight', if: S => owns(S, 'lastlight') }],
      advocate: 'marshal', advice: { marshal: 'Ten feet of stone, right across. Whatever it is, it can go round.' },
      outcome: `It's ten feet high by the Friday. On the Saturday the south side of it is white. It's frost, as thick as your hand, the whole length of the wall, up to a man's shoulder. In some places it's only as high as a table.` },
  ],
});

// ---------------------------------------------------------------------------------------- what frightened people do
const afraid = (S, t) => S.t >= t && !!chose(S, 'act_three') && hostIn(S) >= 1;
// the largest of your towns that still is one; the fort if there is nothing else, and then the Row under your own hall
const other = S => held(S, 'player').filter(p => p !== 'cinderfell' && (p !== flag(S, 'dragon_burned') || !!flag(S, 'burned_rebuilt')) && (p !== 'lastlight' || !flag(S, 'stand')))
  .sort((a, b) => (a === 'lastlight') - (b === 'lastlight') || pop(S, b) - pop(S, a))[0] || (owns(S, 'cinderfell') ? 'cinderfell' : null);
const row = c => c.p === 'cinderfell';
decision({
  id: 'cough_town', kind: 'story', title: 'A show of hands', scene: 'dawn', speaker: 'none', order: 40, aside: true, long: true,
  trigger: (S, c) => (!c || !c.p || owns(S, c.p)) && afraid(S, 30) && from(S, 30, 2) && !!other(S), setup: S => { const p = other(S); return p ? { p } : null; },
  text: (S, c) => (row(c) ? `Tanners' Row` : `{p}`) + ` has put out everyone with a cough. It was done on Monday, by a show of hands, and the gate was barred by dark. A hundred and sixty of them are on the road. The reeve has written to recommend it. "I know that the sleep doesn't begin with a cough," he writes, "but people wanted something done." He encloses the list. The second name on it is his mother's.`,
  options: [
    { id: 'gate', label: 'Break the gate open', hint: 'It will take soldiers. They mean to hold it.',
      effects: [{ honor: 7 }, { unrest: 14, p: 'ctx' }, { do: 'ready', k: 'host', n: -3 }, { do: 'ready', k: 'folk', n: 4 }],
      advocate: 'warden', advice: { warden: 'They were neighbours on Sunday. Make them open it, and make them look.' },
      outcome: `It takes a ram, and there are two people dead behind it. By then a hundred and seven are left to go in. They walk to their own houses. In a good many of them there's another family at the table.` },
    { id: 'all', label: 'Order it everywhere', hint: 'The bread would go further.',
      effects: [{ do: 'ready', k: 'grain', n: 8 }, { do: 'ready', k: 'folk', n: -4 }, { honor: -14 }, { dread: 8 }, { commons: -7 }],
      advocate: 'chancellor', advice: { chancellor: 'I have done the sum with them and without them. I wish I hadn\'t.' },
      outcome: `It's read out in every town by the Sunday. In Tallow Row a woman holds a pillow over her husband's mouth until the constables have gone by. They stop under the window to talk. When they've gone she can't wake him.` },
    { id: 'here', label: (S, c) => (row(c) ? 'Take them into the keep' : 'Take them in here'), hint: 'The people here would have to be told.',
      effects: [{ grain: -18, scale: true }, { do: 'ready', k: 'folk', n: 6 }, { unrest: 9, p: 'seat' }, { commons: -3 }],
      outcome: `A hundred and seven of them get here. The rest are along the road, sitting down. The reeve's mother asks if her son is keeping well. He has a weak chest, she says. She has always told him not to let people hear it.` },
  ],
});
decision({
  id: 'north_road', kind: 'story', title: 'Three were cold ones', scene: 'hall', speaker: 'none', order: 40, aside: true,
  trigger: S => afraid(S, 31) && seen(S, 'cough_town') < S.t,
  text: `They are both shouting. Her son was carrying a ladder, the woman says, and he called out, twice. Some of them do call out, says the captain. He has the north road. Since the new moon he has shot thirty people on it. Three were cold ones. He tells you that himself. "Tell me which, {grace}," he says, "and I'll only shoot those."`,
  options: [
    { id: 'hang', label: 'Hang him', hint: 'The next man will think twice. He will have to.',
      effects: [{ honor: 6 }, { commons: 7 }, { do: 'ready', k: 'walls', n: -4 }, { do: 'ready', k: 'host', n: -3 }],
      outcome: `He undoes his own collar. After that they let people come up to the post and speak. They do it for a week. On the eighth morning there's no signal, and you send up to see. The fire's out, and they're all sitting round it.` },
    { id: 'write', label: 'Give him it in writing', hint: 'Then it is your number, and not his.',
      effects: [{ do: 'ready', k: 'walls', n: 7 }, { dread: 9 }, { honor: -12 }, { commons: -7 }], hidden: [{ flag: 'road_order' }],
      advocate: 'marshal', advice: { marshal: 'He\'s right three times in thirty. I\'d not like to be wrong those three.' },
      outcome: `He has it read to his men. He doesn't send you a figure any more. They push a stake into the bank for each one, and at first they write on it. From the north tower, on a clear day, it looks like a hedge.` },
    { id: 'rope', label: 'A rope, and a bell', hint: 'Stand there, and say your name. The cold ones can\'t.',
      effects: [{ mat: -6 }, { do: 'ready', k: 'walls', n: 3 }, { do: 'ready', k: 'folk', n: 3 }, { lords: -4 }],
      advocate: 'whisperer', advice: { whisperer: 'They\'ll say a thing over and over, {grace}. They never answer one.' },
      outcome: `It works. In the first month twenty-six people say who they are, and are let through. The next is a man of about fifty, by himself, with a stammer. He takes hold of the rope with both hands. He had nearly got it out.` },
  ],
});
decision({
  id: 'gate_prices', kind: 'story', title: 'Made out for two', scene: 'village', speaker: 'none', order: 40, aside: true,
  trigger: S => afraid(S, 32) && seen(S, 'north_road') < S.t,
  text: `It's chalked on the inside of the gatehouse door. A room in the keep, three hundred. The back stair, eighty. The yard by the kitchens, thirty. The yard by the gate, five. It's your own gate sergeant's hand. He gives receipts, and he has sold the keep twice over. Outside, in the wind, there are two hundred people who haven't got five.`,
  options: [
    { id: 'hang', label: 'Hang him on his door', hint: 'The people who paid will want to know.',
      effects: [{ honor: 5 }, { commons: 6 }, { lords: -9 }, { do: 'ready', k: 'folk', n: 4 }],
      advocate: 'marshal', advice: { marshal: 'He was with me at three sieges. Do it before I start remembering them.' },
      outcome: `By noon they've begun to come in past him, with their receipts held out, to ask you if they still count. One woman has paid for the yard by the gate. It's made out for two. She has a girl on each side of her.` },
    { id: 'sell', label: 'Sell them yourself', hint: 'It would buy bread for everyone who is in.',
      effects: [{ gold: 130, scale: true }, { do: 'ready', k: 'grain', n: 5 }, { do: 'ready', k: 'folk', n: -6 }, { honor: -12 }, { commons: -10 }],
      advocate: 'chancellor', advice: { chancellor: 'Every loaf left in the March has a price, {grace}. We haven\'t got it.' },
      outcome: `You double the prices, and they're paid. The two hundred don't go away. There's nowhere for them to go. They sit close up against the outside of the wall, out of the wind. Each morning the ones who are left move up.` },
    { id: 'lots', label: 'Draw for the places', hint: 'Lords and all. White beans and black, in a helmet.',
      effects: [{ commons: 6 }, { lords: -10 }, { do: 'ready', k: 'folk', n: 5 }, { gold: -15 }], hidden: [{ flag: 'drew_lots' }],
      advocate: 'whisperer', advice: { whisperer: 'They will forgive a bean, {grace}. They would never forgive a list.' },
      outcome: `It's done in the open. An old man draws a white one, and puts it into the hand of a girl behind him. Her father takes it from her. He goes in through the gate with it, and doesn't turn round.` },
  ],
});

// ---------------------------------------------------------------------------------------- the last evening
wall({ who: 'The one who was away', when: S => !!flag(S, 'dragon_used'), text: 'There\'s a man on the east stair from the town that you had burned. He was at his sister\'s that day.' });
wall({ who: 'Nightjar', when: S => !!flag(S, 'dragon_sworn') && nest(S) && status(S, 'dravane') !== 'war', text: 'Nightjar is up on the roof, facing north. They have all seen him. No one has asked you why he isn\'t used.' });
wall({ who: 'The short paper', when: S => !!flag(S, 'dragon_order') && nest(S) && status(S, 'dravane') !== 'war', text: 'The short paper has been fetched up to the wall. It says how many it may be. Seraphine has read it again.' });
wall({ who: 'The street by the tannery', when: S => !!flag(S, 'burned_here'), text: 'The street by the tannery has come up. They stand well apart, and they watch the sky, and not the road.' });
wall({ who: 'The cellar people', when: S => !!flag(S, 'burned_rebuilt'), text: 'The people from the town that burned have asked for the cellars. They\'ve set out tables. They\'ve made room for others.' });
wall({ who: 'The empty street', when: S => !!flag(S, 'burned_ploughed'), text: 'Some people have brought their own bread. They come from where the good barley grew, and they won\'t eat yours.' });
wall({ who: 'The seventh', when: S => !!chose(S, 'fog_seventh'), text: 'The first man calls that all\'s well, and it goes along the wall. Everyone is counting. It stops at the last man.' });
wall({ who: 'The ferryman', when: S => !!flag(S, 'saw_ferry'), text: 'The ferryman has the lantern on the north gate. He\'s watching for the way that one of them walks.' });
wall({ who: 'The captain', when: S => !!flag(S, 'road_order'), text: 'The captain from the north road has your order buttoned inside his coat. He\'s asked if there\'s a new one.' });
wall({ who: 'The father', when: S => !!flag(S, 'drew_lots'), text: 'A man by the kitchens has a space left all round him. He came in on his daughter\'s bean.' });
