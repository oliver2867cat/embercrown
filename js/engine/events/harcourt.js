// The man who helps: Lord Harcourt of Blackmere, from the fourth year to the last night. Spoilers throughout.
// He is never funny, he never pleads, and he always waits to be asked. What was not asked is read back in
// harcourt_answers from the answers given in this reign, so an answer that is renamed here has to be renamed in TOLD as well.
//   harcourt        welcome | trusted | watched | sent (the south road) | justice (tried, or judged at the end)
//   harcourt_steward  all | gate: what he was given in harcourt_offers, and what it costs in harcourt_last
//   harcourt_end    block | wall | south          lorimer   hanged | gone | kept
import { decision, wall } from '../events.js';
import { home, bond, flag, chose, seen, status, hostIn } from '../data/storylib.js';

const at = S => flag(S, 'harcourt');
const away = S => at(S) === 'sent' || at(S) === 'justice';
const near = S => bond(S) >= 5;
const met = S => !!chose(S, 'harcourt_comes');                   // a reign begun before he was written never meets him
const kept = S => flag(S, 'lorimer') === 'kept';
const stands = (v, extra) => ({ flag: 'harcourt', v, if: S => !away(S) && (!extra || extra(S)) });

// ------------------------------------------------------------------- a gift
decision({
  id: 'harcourt_comes', kind: 'story', title: 'Seventy torches', scene: 'wall', speaker: 'petitioner', speakerName: 'Lord Harcourt of Blackmere', order: 5, long: true,
  trigger: S => S.t >= 12 && S.t <= 16 && !!chose(S, 'feast_toast') && S.t > seen(S, 'feast_toast') + 1,
  text: S => `Riders on the north road, after dark, and every one of them is carrying a torch. Captain Lorimer, who has kept that gate for twenty years, has shut it, and has the bows up. One man comes on alone, with his hands open. He is Lord Harcourt of Blackmere. "They've torches so that you could count them," he says. "Seventy. They're for your marshal. ` +
    (S.dread >= 60 ? `People say that you are hard. I came because of it."` : `I heard how you stood, at the Feast. I don't suppose that you've been told it was well done."`),
  options: [
    { id: 'take', label: 'Take them, and thank him', hint: 'No other lord has sent you a man since the Feast.',
      effects: [{ unit: 'riders' }, { lords: 4 }], hidden: [{ flag: 'harcourt', v: 'welcome' }, { later: 'harcourt_quietly', in: 2 }],
      advocate: 'marshal', advice: { marshal: 'Seventy, mounted and fed. I have been asking for that since the thaw.' },
      outcome: `He hands them over by name, all seventy, and comes in to supper last. He talks to you about roads and winter grain, as he would to anyone who knew their trade. It is late before you see that the others have gone to bed.` },
    { id: 'cost', label: 'Ask what they cost', hint: 'He will have an answer. He seems the kind.',
      effects: [{ unit: 'riders' }, { honor: 2 }], hidden: [{ flag: 'harcourt', v: 'watched' }, { later: 'harcourt_quietly', in: 2 }],
      outcome: `"Nothing," says Lord Harcourt. "You'll be told to beware of a man who wants nothing. You should listen to that." He gives up his sword to Captain Lorimer before she has asked for it. She has him walk in ahead of her.` },
    { id: 'home', label: 'Send the seventy home', hint: 'The town has seen enough of lords with armed men.',
      effects: [{ commons: 5 }, { honor: 2 }, { lords: -4 }], hidden: [{ flag: 'harcourt', v: 'watched' }, { later: 'harcourt_quietly', in: 2 }],
      advocate: 'whisperer', advice: { whisperer: 'I\'m told nothing against him. I have never been told nothing before.' },
      outcome: `"Of course," he says. They turn in the road, and the torches go back up the hill in a line. He asks if he might stay for the season himself, with one servant. You can't think of a reason why not.` },
  ],
});

// ------------------------------------------------------------------- the word
decision({
  id: 'harcourt_quietly', kind: 'chain', title: 'Seventeen bags', scene: 'council', speaker: 'petitioner', speakerName: 'Lord Harcourt', order: 5, urgent: true, cause: false,
  text: `The money is on the council table, in seventeen bags. The villages round Blackmere have paid no tax since the Feast. They burned one bailiff's cart, and broke the next one's arms. Now they've paid all of it, and a year ahead. {chancellor} has counted it twice. "How was it done?" you ask. "Quietly," says Lord Harcourt. He waits, in case there is anything else.`,
  options: [
    { id: 'thank', label: 'Thank him', hint: 'It is done, and it is all there.',
      effects: [{ gold: 110, scale: true }, { unrest: -6, p: 'all' }, { lords: 4 }], hidden: [{ flag: 'harcourt', v: 'trusted' }, { later: 'harcourt_how', in: 3 }],
      advocate: 'chancellor', advice: { chancellor: 'It is correct to the penny. I have nothing to add to it.' },
      outcome: `"I was glad to be of use," he says, and that is all that anyone says about it. The bags go down to the vault. That night you sleep until it is light. You haven't done that since the Feast.` },
    { id: 'ask', label: 'Quietly how?', hint: 'He would tell you. He is waiting to be asked.',
      effects: [{ gold: 110, scale: true }, { honor: 2 }, { lords: -2 }], hidden: [{ flag: 'harcourt', v: 'watched' }, { later: 'harcourt_how', in: 1 }],
      advocate: 'whisperer', advice: { whisperer: 'I\'ve had no letter out of Blackmere this month. Not one, about anything.' },
      outcome: `"I had each house make a choice," says Lord Harcourt. "They made it themselves. It took an afternoon." He waits for the next question. {chancellor} has stopped writing. You could ask it. Down in the yard they are ringing the bell for supper.` },
    { id: 'back', label: 'Send it all back', hint: 'They broke a man\'s arms sooner than pay it.',
      effects: [{ honor: 3 }, { commons: 4 }, { lords: -6 }], hidden: [{ gold: 110, scale: true }, { flag: 'harcourt', v: 'watched' }, { later: 'harcourt_how', in: 2 }],
      advocate: 'warden', advice: { warden: 'People who burn a cart don\'t pay a year ahead. Something was done to them.' },
      outcome: `Inside the week it is back in your yard, all seventeen bags. The carter had knocked at every door, and told them it was a gift from the crown. "They were on their knees," he says. "They begged me to take it away."` },
  ],
});
// what went to Blackmere, for anyone who reads the bill
decision({
  id: 'short_lengths', kind: 'petition', act: [2], title: 'Cut to order', scene: 'hall', speaker: 'petitioner', speakerName: 'A ropemaker', weight: 40,
  when: S => !!chose(S, 'harcourt_quietly') && !chose(S, 'harcourt_how') && seen(S, 'no_village') < 0,
  text: `"To Lord Harcourt, for the Crown. Hemp rope, new. Twenty-two lengths of ten feet, cut to order. Wanted by the Friday. To be left at Blackmere, after dark, by the back lane." The ropemaker has waited since then for her money. She wants it from you, because it is your name on the order. She reads it out again, in case you hadn't been listening.`,
  options: [
    { id: 'pay', label: 'Pay the woman', hint: 'It is a small bill, and it is owed.',
      effects: [{ gold: -20 }, { commons: 3 }],
      advocate: 'chancellor', advice: { chancellor: 'It\'s in order. It has a signature, and a date, and it is overdue.' },
      outcome: `She counts it, and signs for it, and hopes that you'll think of her another time. The order goes into the drawer with the rest of that month's. It has your name at the top, and the clerk has written "Paid" across it.` },
    { id: 'why', label: 'Ask why so short', hint: 'Rope is sold by the hundred feet.',
      effects: [{ honor: 3 }, { lords: -2 }],
      outcome: `"I did ask," says the ropemaker. "His man said it was for twenty-two people, and they'd each want their own." She had thought that he meant cows. She stands there with the bill in her hand. Then she goes, and leaves it behind.` },
    { id: 'his', label: 'Send it to Lord Harcourt', hint: 'He gave the order. He will know what it was.',
      effects: [{ lords: 3 }],
      outcome: `It is paid the same day, with a civil note to say that you should never have been troubled. In future such things will go straight to him. After that there are fewer papers on your desk in the mornings.` },
  ],
});

// ------------------------------------------------------------------- the afternoon
decision({
  id: 'harcourt_how', kind: 'chain', title: 'Until it got dark', scene: 'window', speaker: 'petitioner', speakerName: 'A man from Blackmere', order: 3, urgent: true, long: true, cause: false,
  text: (S, c) => `"We were to choose one out of every house, to hang," says the man. "Ourselves. Lord Harcourt gave us until it got dark." There are twenty-two houses at Blackmere. "Ours was my father. He put his hand up. Next door chose the son's wife. She'd only come there in the spring." ` +
    (c.k === 'ask' ? `You had asked how it was done. Captain Lorimer has found you a man who knows, and brought him up by the back stair. ` : `He had been three days outside your gate. Captain Lorimer brought him up in the end, by the back stair. `) +
    `"We don't go in to one another now," he says. "They'd ask us how we chose."`,
  options: [
    { id: 'keep', label: 'Keep Lord Harcourt', hint: 'It worked. There are other valleys that owe you.',
      effects: [{ gold: 90, scale: true }, { unrest: -10, p: 'all' }, { lords: 6 }, { honor: -7 }], hidden: [{ flag: 'harcourt', v: 'trusted' }],
      advocate: 'chancellor', advice: { chancellor: 'It worked, {grace}. I sat up all night trying to make the figures say otherwise.' },
      outcome: `You have the man given supper, and a bed. By the morning he has gone, and it hasn't been slept in. That month three more valleys pay before they are asked. Lord Harcourt brings you the figures. You don't mention the man. Nor does he.` },
    { id: 'face', label: 'Say it to his face', hint: 'He won\'t deny it. He would only explain.',
      effects: [{ honor: 4 }, { commons: 3 }, { lords: -4 }], hidden: [{ flag: 'harcourt', v: 'watched' }],
      outcome: `"Twenty-two," says Harcourt. "The levy would have killed two hundred. I told them that a child would count. They wouldn't hear of it, and after that they were quicker over the rest. People will bear most things, once they've been let refuse something."` },
    { id: 'send', label: 'Send him far away', hint: 'Warden of the South Road. On paper it is an honour.',
      effects: [{ gold: -25, scale: true }, { commons: 3 }, { lords: -2 }], hidden: [{ flag: 'harcourt', v: 'sent' }],
      advocate: 'marshal', advice: { marshal: 'Give him a road to mind, a long one. I don\'t want him behind me.' },
      outcome: `He thanks you, and is gone within the week. He leaves a paper to be signed, about the road guard: how many, who pays them, and whom they answer to. It is usual, he says. He drew it up to save you trouble.` },
    { id: 'trial', label: 'Put him on trial', hint: 'Twelve lords would have to sit on it.',
      effects: [{ commons: 7 }, { honor: 5 }, { lords: -10 }], hidden: [{ flag: 'harcourt', v: 'justice' }],
      advocate: 'warden', advice: { warden: 'Have it said out loud, in front of people. Every name.' },
      outcome: `They are out for less time than it takes to light the fire. A lord may hang his own tenants, they find. From now on he must keep to his house. It's at Blackmere. The man who walked here asks if he can stay.` },
  ],
});
decision({
  id: 'no_village', kind: 'petition', act: [2], title: 'Where from', scene: 'village', speaker: 'petitioner', speakerName: 'A weaver', weight: 3,
  when: S => !!chose(S, 'harcourt_how') && S.t > seen(S, 'harcourt_how') && seen(S, 'short_lengths') < 0,
  text: `Name: she has given it. Trade: weaver. Age: thirty. The clerk has got as far as "Where from", and she has stopped. Without it he can't put her on the town roll. If she isn't on the roll she can't rent a room here, or be buried. The queue goes out of the door. "Does it have to be a place?" she says.`,
  options: [
    { id: 'here', label: 'Write down Cinderfell', hint: 'Then the town must keep her, if she falls ill.',
      effects: [{ commons: 4 }, { gold: -15 }],
      advocate: 'warden', advice: { warden: 'Put down here. She is here.' },
      outcome: `She has taken a room over the chandler's. She pays on the day, and gives no trouble. She lives by herself, the chandler says. She asked for two beds, and every morning she makes them both.` },
    { id: 'ask', label: 'Ask her again, gently', hint: 'The clerk has put his pen down.',
      effects: [{ honor: 3 }, { commons: -2 }],
      outcome: `"Blackmere," she says, so low that he has to have it twice. An old man behind her takes off his cap. The woman next to him picks up her little boy, and goes and stands in the other line.` },
    { id: 'rule', label: 'No place, no roll', hint: 'Every parish pays for its own. It is the law.',
      effects: [{ lords: 3 }, { gold: 10 }, { commons: -4 }],
      advocate: 'chancellor', advice: { chancellor: 'If we waive it for one, we shall be keeping half of the north.' },
      outcome: `She says that she understands. The clerk rules a line through her. When he calls the next two in the queue, they have gone as well. He has their names, and their trades.` },
  ],
});

// ------------------------------------------------------------------- three pages
// a house that might want to buy a gate: alive, and nobody's ally
const buyer = S => ['dravane', 'merrow', 'sarn', 'varkald'].filter(h => ['war', 'truce', 'peace', 'pact'].indexOf(status(S, h)) >= 0)[0] || null;
decision({
  id: 'harcourt_letter', kind: 'story', title: 'Shut. All in.', scene: 'council', speaker: 'petitioner', speakerName: S => (away(S) ? 'A letter in the night' : 'Lord Harcourt'), order: 4, urgent: true, long: true, patient: 25,
  trigger: S => S.t >= 22 && S.t <= 27 && !!chose(S, 'harcourt_how') && S.t > seen(S, 'harcourt_how') + 1,
  setup: S => ({ h: buyer(S) }),
  text: (S, c) => `Shut. All in. It comes up to you every night in the gate book, in Captain Lorimer's square hand. In twenty years it has never said more. She carried you along that wall on her shoulders, when you were five. ` +
    (at(S) === 'sent' ? `Now a rider has come up from the south road with a letter. ` : at(S) === 'justice' ? `Now a rider has come from Blackmere with a letter. `
      : chose(S, 'harcourt_how') === 'face' ? `Lord Harcourt, whom you no longer ask to sit, has put a letter in front of you. ` : `Now Lord Harcourt has put a letter in front of you. `) +
    `It is three pages, to ` + (c.h ? `{leader}` : `a captain for hire`) + `, in the same square hand: the hours, the bolts, and her price. ` +
    (away(S) ? `"You've no reason to believe me," Lord Harcourt has written on the back. "Compare the hands."`
      : at(S) === 'watched' ? `"I know how this must seem, coming from me," he says. "Compare the hands."` : `"I'd have given anything for it to be another name," he says.`),
  options: [
    { id: 'hang', label: 'Hang her', hint: 'It is the law, for a gate.',
      effects: [{ dread: 6 }, { lords: 6 }, { commons: -5 }], hidden: [{ flag: 'lorimer', v: 'hanged' }, stands('trusted'), { later: 'harcourt_gate', in: 2 }],
      outcome: `It is done at her own gate, at first light, with the watch drawn up. She doesn't say that the letter isn't hers. She hasn't been told that there is one. "Who's got the gate?" says Captain Lorimer. You hadn't thought about that.` },
    { id: 'dismiss', label: 'Take the gate from her', hint: 'She would live. You needn\'t say what you have read.',
      effects: [{ lords: 4 }, { do: 'ready', k: 'walls', n: -3 }], hidden: [{ flag: 'lorimer', v: 'gone' }, stands('trusted'), { later: 'harcourt_gate', in: 2 }],
      advocate: 'chancellor', advice: { chancellor: 'One needn\'t be certain, to change a lock. Only careful.' },
      outcome: `She unhooks the key and gives it to you. It is warm. She waits to be told why, and you don't tell her. She goes out by the north gate, and stands there until she has heard it barred behind her. Then she walks.` },
    { id: 'tear', label: 'Tear it up', hint: 'You have known her all your life.',
      effects: [{ honor: 3 }, { lords: -5 }], hidden: [{ flag: 'lorimer', v: 'kept' }, { later: 'harcourt_gate', in: 2 }],
      advocate: 'marshal', advice: { marshal: 'If she has sold that gate, I\'m no judge of soldiers. Ask anyone on it.' },
      outcome: S => (away(S) ? `It burns well. At ten the gate book comes up. Shut. All in. You don't tell her that there was a letter. By the end of the week she has asked {marshal} whether she has done something wrong.`
        : `He picks the pieces up from the floor, every one, and puts them in his sleeve. "I'm glad that you could do it," says Harcourt. "I hope you're right." At ten the gate book comes up. Shut. All in. You don't tell her.`) },
    { id: 'show', label: 'Have her read it', hint: 'In front of you. All three pages.',
      effects: [{ honor: 4 }, { lords: -5 }], hidden: [{ flag: 'lorimer', v: 'kept' }, stands('watched'), { later: 'harcourt_gate', in: 2 }],
      advocate: 'whisperer', advice: { whisperer: 'Three pages, {grace}. I\'ve read her gate books. She doesn\'t write sentences.' },
      outcome: `She reads with one finger under the line, down to the second page. "That's my hand," says Captain Lorimer. "I never wrote it." She has gone white round the mouth. "He had my old gate books, when he first came. He said he admired them."` },
  ],
});

// ------------------------------------------------------------------- what she had been standing between
decision({
  id: 'harcourt_gate', kind: 'chain', title: S => (kept(S) ? 'From the inside' : 'By this gate'), scene: 'wall', speaker: 'petitioner', speakerName: S => (kept(S) ? 'Captain Lorimer' : 'Hal, a carter\'s boy'),
  order: 4, urgent: true, long: true, cause: false,
  text: (S, c) => (kept(S)
    ? `Captain Lorimer asks if you would walk along the wall with her. She doesn't say a word until you are past the last of the sentries. "There's a clerk been standing my lads their beer," she says then. "He asks when you ride out, {grace}, and by which gate. He asks how long it takes to bar it, from the inside." ` +
      (c.k === 'show' && !away(S) ? `Lord Harcourt was shocked, about the letter. He dismissed a clerk for it. This is another one. ` : `He is one of Lord Harcourt's. `) + `"He's never asked how long it takes to open," says Captain Lorimer.`
    : `The gate book hasn't come up since you ` + (flag(S, 'lorimer') === 'hanged' ? `hanged her` : `sent her away`) + `. At midnight you go down to see why. There's a boy of fifteen on her stool, called Hal, and he can't write. One of Lord Harcourt's clerks has the good chair. "It's people from up there, wanting to see you," says Hal. "The Captain used to take them up. Now he asks where they're from, and they go in at that door." He has counted thirty-three. "They don't come out by this gate," says Hal.`),
  options: [
    { id: 'self', label: S => (kept(S) ? 'Tell him the wrong hours' : 'Bring them up to me'), hint: S => (kept(S) ? 'And see who comes, and when.' : 'Whoever knocks, at any hour. The lords will hate it.'),
      effects: [{ lords: -5 }, { commons: 5, if: S => !kept(S) }, { do: 'ready', k: 'walls', n: 5, if: kept }], hidden: [stands('watched')],
      outcome: S => (kept(S) ? `Captain Lorimer makes them up herself, and they are twenty minutes out. The clerk writes it all down. Every night for a month a rider comes by the north gate in the dark, and tries it. He is always twenty minutes late.`
        : `The first is a woman who has come about a well. You ask her about the thirty-three. There's a barn, she says, on the Blackmere road. When your riders get there it is empty. The walls have been limewashed, up to a man's height.`) },
    { id: 'seize', label: 'Arrest the clerk', hint: 'He will know names. He will be missed.',
      effects: [{ dread: 4 }, { commons: 3 }, { lords: -5 }], hidden: [stands('watched')],
      advocate: 'whisperer', advice: { whisperer: 'Let me have him for one evening, before anyone knows that we do.' },
      outcome: `He is put in the deep cell, to be questioned in the morning. In the morning he's dead. The door is still locked. The gaoler has a wife and three girls, and says that he heard nothing. Lord Harcourt pays for the burial.` },
    { id: 'leave', label: S => (kept(S) ? 'Mention it to Harcourt' : 'Go back to bed'), hint: S => (kept(S) ? 'He would see to it. He always has.' : 'It has been such a quiet year.'),
      effects: [{ lords: 5 }, { gold: 45, scale: true }, { unrest: -8, p: 'seat' }], hidden: [stands('trusted')],
      outcome: S => (kept(S) ? (away(S) ? `He is ashamed of it, he writes, by return.` : `"I'm ashamed of it," he says.`) + ` By evening the clerk has gone. You aren't told where. The watch aren't asked their hours again. Two of the lads who talked to him don't come in for their turn, that night or any night.`
        : `Hal lights you back as far as the stair. There are no petitioners at all from the north that month. You ride, and read, and go to bed early. The roads are safe. The lords all say how well you are looking.`) },
  ],
});

// ------------------------------------------------------------------- you needn't see any of it
decision({
  id: 'harcourt_offers', kind: 'story', title: 'Any of it', scene: 'council', speaker: 'petitioner', speakerName: 'Lord Harcourt', order: 3, urgent: true, long: true,
  trigger: S => S.t >= 25 && S.t <= 30 && !!chose(S, 'harcourt_gate') && S.t > seen(S, 'harcourt_gate') + 1,
  text: S => `"You do this well, and it is killing you," says Lord Harcourt. ` + (at(S) === 'sent' ? `He is supposed to be on the south road. ` : at(S) === 'justice' ? `He is supposed to be at Blackmere. `
    : chose(S, 'harcourt_gate') === 'seize' ? `Neither of you has ever mentioned the clerk who died in your cells. ` : chose(S, 'harcourt_letter') === 'show' ? `You've had him watched since that letter, and he has been careful to make it easy. `
      : chose(S, 'harcourt_how') === 'face' ? `You told him once what you thought of him. He has never held it against you. ` : ``) +
    `It's past midnight, and there are only the two of you. "Give me the law, the gate and the treasury. I'd have eight hundred men on the north wall by the new year. The lords would trouble you no more. People are going to be spent, {grace}. They're being spent now, badly, by someone who can't sleep." He says it kindly. "You needn't see any of it."`,
  options: [
    { id: 'all', label: 'Give it to him', hint: 'Eight hundred men, and a night\'s sleep.',
      effects: [{ unit: 'menatarms', n: 2 }, { do: 'ready', k: 'host', n: 6 }, { unrest: -12, p: 'all' }, { lords: 12 }, { honor: -6 }], hidden: [{ flag: 'harcourt', v: 'trusted' }, { flag: 'harcourt_steward', v: 'all' }],
      outcome: `They come in by the north gate, two by two, and take over the wall. You sleep. The papers that reach you have the hard part crossed out already. Some mornings there is nothing on your desk at all, and you don't ask why.` },
    { id: 'gate', label: 'Only the gate', hint: 'Some of the men, for one key.',
      effects: [{ unit: 'menatarms' }, { do: 'ready', k: 'host', n: 3 }, { lords: 4 }, { honor: -2 }], hidden: [{ flag: 'harcourt', v: 'trusted' }, { flag: 'harcourt_steward', v: 'gate' }],
      outcome: S => (kept(S) ? `"Captain Lorimer can keep her post," he says. "I only want to know that it is shut." ` : `"I only want to know that it is shut," he says. `) +
        `The men come within the month, as he promised. He has had a second key cut, he tells you, to be safe. You nod.` },
    { id: 'no', label: 'No', hint: 'He has the ear of every lord you have.',
      effects: [{ honor: 5 }, { lords: -9 }, { unrest: 5, p: 'all' }], hidden: [stands('watched')],
      outcome: `"I thought you'd say so," says Harcourt. "I would have been glad to be wrong." He closes the door without a sound. Within the month Lord Cade and Lord Garrick have both called their men home. Their letters use the same words.` },
    { id: 'call', label: 'Call the guard', hint: 'There are two of them on the stair.',
      effects: [{ dread: 5 }, { commons: 4 }, { lords: -12 }], hidden: [stands('watched')],
      outcome: `You call. The stair is quiet. "They'll come," says Harcourt, and he waits with you. It takes far too long. When they do come they're gentle with him. By Thursday sixteen lords have stood surety, and he is bowing to you in the hall.` },
  ],
});

// ------------------------------------------------------------------- the gate, and the hand on it
decision({
  id: 'north_gate', kind: 'story', title: 'Since Tuesday', scene: 'window', speaker: 'petitioner', speakerName: 'Young Lord Peverell', order: 9, urgent: true, long: true,
  trigger: S => !!chose(S, 'act_three') && ((!!chose(S, 'in_case') && S.t > seen(S, 'in_case') && (S.t >= 32 || hostIn(S) <= 3)) || hostIn(S) <= 1),
  text: S => `It is two in the morning, and young Lord Peverell is at the end of your bed. ` + (chose(S, 'in_case') ? `It was he who drew the short straw. ` : ``) +
    (met(S) ? `Six of the lords mean to bar the north gate behind you, the next time you go out through it, and leave you to what's coming, as the price of the town. "We're only frightened," he says. "None of us could have thought of it." His teeth are chattering. "There's a seventh. I can't say him. He'd know it was me. ` + (home(S) ? `Your sister's known since Tuesday."` : `I ought to have come on Tuesday."`)
      : `Six of the lords mean to shut the north gate behind you, the next time you go out through it, and make terms. "There aren't any terms," he says. "I know that. I went up and saw them. I said yes, to hear the rest of it." His teeth are chattering. ` + (home(S) ? `"Your sister's known since Tuesday," he says.` : `"I ought to have come on Tuesday," he says.`)),
  options: [
    { id: 'yard', label: 'Have them out of bed', hint: 'In their nightshirts. In front of everybody.',
      effects: [{ lords: -9 }, { dread: 6 }, { manpower: 3 }], hidden: [{ flag: 'six_lords', v: 'yard' }, { later: 'what_she_knew', in: 0 }],
      outcome: S => `Six lords, in the yard, in their nightcaps, with the whole watch looking on. ` + (met(S) ? `You ask them who the seventh is. None of them will say it. One of them has wet himself. By the morning they have gone south. Their men haven't.` : `One of them is holding a hot brick in a sock. You don't say anything. By the morning they have gone south. Their men haven't.`) },
    { id: 'gate', label: 'Give them the gate', hint: 'To hold. From the outside.',
      effects: [{ do: 'ready', k: 'walls', n: 7 }, { lords: -5 }], hidden: [{ flag: 'six_lords', v: 'gate' }, { later: 'what_she_knew', in: 0 }],
      outcome: `You thank them for taking such an interest in it. They shall have it, all six, on the north side, with their own men, and you'll see that it's barred behind them. "For how long?" says one. Until you knock, you tell him.` },
    { id: 'bolt', label: 'Ask who has the bolt', hint: 'Somebody must have been paid to do it.',
      effects: [{ honor: 3 }], hidden: [{ flag: 'hal' }, { flag: 'six_lords', v: 'left' }, { later: 'what_she_knew', in: 0 }],
      outcome: S => (met(S) && !kept(S) && chose(S, 'harcourt_gate') ? `It is Hal, on the Captain's old stool.` : kept(S) ? `It is a carter's boy called Hal, who has the gate while Captain Lorimer sleeps.` : `It is a carter's boy called Hal, who does the gate at night.`) +
        ` They gave him a silver penny. He has it on a string, and shows you. You ask what he is going to do. "I don't know yet," says Hal.` },
  ],
});
decision({
  id: 'what_she_knew', kind: 'chain', title: 'Seven', scene: 'hall', speaker: S => (home(S) ? 'liora' : 'none'), order: 1, urgent: true, long: true, cause: false,
  when: S => home(S) || met(S),
  text: S => (!home(S)
    ? `By the morning there is a paper under your door, in Lord Peverell's writing. It is the plan for the gate, with who does what. One of them talks to the guard. One holds the horses. One goes round the town afterwards, to say how you fell. There are seven names. The last has been written, and scratched out, and written again. It's Harcourt. Next to it there are only two words. "Shuts it."`
    : `Liora is on the stair with a candle, fully dressed. ` + (met(S)
      ? (near(S) ? `"Seven," she says. "Peverell couldn't say it, could he? It's Harcourt." She has a list. It has got down what each of them drank. "The cold ones get you, and he gets the south. He's going to make me queen of it. He'd brought a crown, in a hat box. I said yes to it on Tuesday. I wanted to see who else would come."`
        : `"Seven," she says. "It's Harcourt." She has a list. She holds it out, and doesn't quite let go of it. "He'd brought a crown, in a hat box. He said that I'd be better at it than you. I'd said it to myself before he had got the lid off. I've had this since Tuesday."`)
      : (near(S) ? `"Seven," she says. "He'll have told you six. He left out his uncle." She has a list. It has got down what each of them drank. "They're going to make me queen. They'd brought a crown, in a hat box. I said yes to it on Tuesday. I wanted to see who else would come."`
        : `"Seven," she says. "He left out his uncle." She has a list. She holds it out, and doesn't quite let go of it. "They said that I'd be better at it than you. I'd said it to myself before they had got their hats off. I've had this since Tuesday."`))),
  options: [
    { id: 'thank', label: S => (home(S) ? 'Thank her' : 'Have him taken now'), hint: S => (home(S) ? 'She might have told you on the Tuesday.' : 'Before the rest of them are awake.'),
      effects: [{ do: 'ready', k: 'host', n: 5 }], hidden: [{ inc: 'bond', if: home }, { later: 'harcourt_answers', in: 0 }],
      outcome: S => (!home(S) ? `He is up, and dressed, with his cloak over his arm. He has paid off his servant, and sent him home. "I thought that it would be Peverell," says Lord Harcourt. He gives his sword to the youngest of the guards.`
        : near(S) ? `"You'd have done something noble," says Liora. "I needed them till Thursday. They've each sent home for their men, to put me on the throne with. It's about two thousand." She blows out the candle. "They'll be so cross," she says.`
          : `She lets go of it. "I was going to burn it," says Liora. "And then I was going to use it. I've been up and down this stair since Sunday." She gives you the candle, too. She had thought that you would shout.`) },
    { id: 'better', label: S => (home(S) ? 'Say that she would be' : 'Ride out through it'), hint: S => (home(S) ? 'Better at it. You have thought so for years.' : 'At noon, as they planned. He never needed the other six.'),
      effects: [{ commons: 3 }], hidden: [{ inc: 'bond', if: home }, { flag: 'told_her_so', if: home }, { later: 'harcourt_answers', in: 0 }],
      outcome: S => (!home(S) ? `You are thirty yards out when you hear it move. It closes by a foot, and stops. You turn round. Lord Harcourt is in the gap, with both hands on the gate, and all of the watch are behind him with their spears down.`
        : `"I know," says Liora. She sits down on the stair. "I'd be so good at it. I'd hate every minute." After a bit she says, "Do you?" You sit down as well. The candle has burned out before you have finished answering.`) },
    { id: 'stop', label: S => (home(S) ? 'Never do that again' : 'Ask Peverell why'), hint: S => (home(S) ? 'You went for days without knowing.' : 'He is still on the stair. He has not been to bed.'),
      effects: [{ dread: 2 }], hidden: [{ later: 'harcourt_answers', in: 0 }],
      outcome: S => (!home(S) ? `"He asked about my chest," says Lord Peverell. "He remembered what I'd said the time before. No one here does." He is crying. "He asked if I was cold at night, and if I'd like that to stop." You send for Lord Harcourt.`
        : `"No," says Liora. It isn't a promise. She is only answering the question. She goes up ahead of you with the candle, and at the top she waits, so that you can see where to put your feet.`) },
  ],
});

// ------------------------------------------------------------------- the times you didn't ask
// [weight, card, answer, what he says of it]: the three heaviest that are true of this reign, in the order in which they happened
const TOLD = [
  [5, 'harcourt_quietly', 'thank', () => `You asked how it was done. I said 'quietly', and you thanked me.`],
  [2, 'harcourt_quietly', 'ask', () => `You asked me one question about Blackmere. I waited for the second.`],
  [6, 'short_lengths', 'pay', () => `You paid for the rope. You didn't ask what it was for.`],
  [3, 'short_lengths', 'his', () => `You had the bill for the rope, and you sent it on to me.`],
  [7, 'harcourt_how', 'keep', () => `You gave the man from Blackmere a bed, and you kept me.`],
  [4, 'harcourt_how', 'send', () => `You knew about Blackmere, and you gave me a road.`],
  [10, 'harcourt_letter', 'hang', () => `You hanged Captain Lorimer, and never asked if she had written it.`],
  [8, 'harcourt_letter', 'dismiss', () => `You took the gate from Captain Lorimer, and never told her why.`],
  [2, 'harcourt_letter', 'tear', () => `You tore up a letter, and didn't ask who had made it.`],
  [9, 'harcourt_gate', 'leave', S => (kept(S) ? `Captain Lorimer warned you about my clerk, and you told me.` : `The boy told you about the thirty-three, and you went back to bed.`)],
  [8, 'harcourt_offers', 'all', () => `I said you needn't see any of it, and you didn't ask what it was.`],
  [6, 'harcourt_offers', 'gate', () => `I told you about the second key, and you nodded.`],
];
const unasked = S => {
  const l = TOLD.filter(x => chose(S, x[1]) === x[2]), best = l.slice().sort((a, b) => b[0] - a[0]).slice(0, 3);
  return l.filter(x => best.indexOf(x) >= 0).map(x => x[3](S));
};
decision({
  id: 'harcourt_answers', kind: 'chain', title: 'In order', scene: 'council', speaker: 'petitioner', speakerName: 'Lord Harcourt', order: 0, urgent: true, long: true, cause: false,
  when: met,
  text: S => {
    const l = unasked(S);
    return (home(S) ? `Lord Harcourt comes as soon as he is sent for. "I was always going to shut it myself," he says. "I wouldn't have left that to a boy." `
      : `"I was always going to shut it myself," says Lord Harcourt. "I wouldn't have left that to a boy." He asks you for nothing. `) +
      (l.length ? `He goes through it in order, like accounts.\n"` + l.join(` `) + `"\n` + (S.dread >= 60 ? `"You'd have done the same, {grace}," he says. "You'd have done it in the square."` : `"You had only to ask me," he says.`)
        : `"You always asked," he says. "Every time. I told the others that you would never be tired enough, and so it had better be the gate." He considers you. "I'd have been a good servant to someone who slept."`);
  },
  options: [
    { id: 'block', label: 'The block', hint: 'All of them will come to see it.',
      effects: [{ commons: 6 }, { dread: 5 }, { lords: -6 }], hidden: [{ flag: 'harcourt', v: 'justice' }, { flag: 'harcourt_end', v: 'block' }, { later: 'harcourt_last', in: 0, if: S => hostIn(S) <= 0 }],
      outcome: `He asks if you will be there. You hadn't decided. "I think that you should be," says Lord Harcourt. "You ought to see one." So you stand at the front, and you see it. It takes two strokes.` },
    { id: 'wall', label: 'The wall. The north side.', hint: 'With a spear, and the gate barred behind him.',
      effects: [{ do: 'ready', k: 'host', n: 7 }, { lords: -3 }], hidden: [{ flag: 'harcourt', v: 'justice' }, { flag: 'harcourt_end', v: 'wall' }, { later: 'harcourt_last', in: 0, if: S => hostIn(S) <= 0 }],
      outcome: `He tries three spears, and takes the second. He walks out, and the bar goes across. From the wall you can see him pacing out the ground, for the best place to stand. He leaves room for a man on either side. It stays empty.` },
    { id: 'south', label: 'Let him go south', hint: 'With his life. The lords would remember it.',
      effects: [{ lords: 9 }, { honor: 3 }, { commons: -6 }], hidden: [{ flag: 'harcourt', v: 'sent' }, { flag: 'harcourt_end', v: 'south' }, { later: 'harcourt_last', in: 0, if: S => hostIn(S) <= 0 }],
      outcome: `"That's a mistake," says Harcourt. He tells you why, point by point, as he has always told you things. He has men in the south, and no more reason to be patient. He'd give it a month. Then he bows, and goes.` },
  ],
});

// ------------------------------------------------------------------- the last piece of advice
const all = S => flag(S, 'harcourt_steward') === 'all', key = S => flag(S, 'harcourt_steward') === 'gate';
const south = S => flag(S, 'harcourt_end') === 'south' && S.t > seen(S, 'harcourt_answers');
const PRICE = [{ grain: -16, if: south, done: true }, { loseMen: 0.12, if: all, done: true }, { gold: -110, scale: true, if: all, done: true }];
// the readiness that an answer brings to the walls, less six if the bar of the gate has been sawn through
const WALLS = n => [{ do: 'ready', k: 'walls', n, if: S => !key(S) }, { do: 'ready', k: 'walls', n: n - 6, if: key }];
decision({
  id: 'harcourt_last', kind: 'story', title: 'With your name on it', scene: 'wall', speaker: 'none', order: 2, urgent: true, long: true, cause: false,
  trigger: S => !!flag(S, 'harcourt_end') && hostIn(S) <= 0,
  text: S => ({
    block: `They found it in Lord Harcourt's room, with your name on it. `,
    wall: `It was passed in through the wicket of the north gate, with your name on it. It is from Lord Harcourt. `,
    south: south(S) ? `It has come from the south, with your name on it. Lord Harcourt signs himself Protector now. He has kept back your last grain carts. ` : `Lord Harcourt left it behind him in his room, with your name on it. `,
  }[flag(S, 'harcourt_end')] || `It has your name on it. It is from Lord Harcourt. `) +
    `Thirty houses lean against the north wall, he writes. They must come down tonight, or the wall will be climbed from their roofs. Do it quietly. Send the carts first. If the people are told they will argue, and you haven't got a day to lose. {marshal} has been to look. It is all true.` +
    (all(S) ? ` Harcourt's men went in the night, with the pay chest.` : key(S) ? ` The last line says that he had the bar of that gate sawn through.` : ``),
  options: [
    { id: 'quiet', label: 'Do it his way', hint: 'It would be finished by midnight.',
      effects: WALLS(9).concat([{ commons: -7 }, { honor: -5 }], PRICE), hidden: [{ flag: 'harcourt_houses', v: 'quiet' }],
      outcome: `The carts go down at dusk, with sacking round the wheels. It is finished by midnight, as he said it would be. There was one old man who wouldn't come out. You ask {marshal} how it went. "Quietly," says {marshal}.` },
    { id: 'ask', label: 'Go down and ask them', hint: 'It would cost you the day. They might say no.',
      effects: WALLS(3).concat([{ do: 'ready', k: 'folk', n: 5 }, { commons: 3 }], PRICE), hidden: [{ flag: 'harcourt_houses', v: 'asked' }],
      outcome: `One man shouts at you for an hour, and he's right. A woman says no, and shuts her door. The family next to her get up on their own roof, and hand down the slates. By dark there are five houses left, and hers.` },
    { id: 'burn', label: 'Burn it', hint: 'The houses would stand. So would the danger.',
      effects: WALLS(-4).concat([{ honor: 3 }, { commons: 4 }], PRICE), hidden: [{ flag: 'harcourt_houses', v: 'stand' }],
      outcome: `Thirty families go to bed against the north wall, and aren't told that there was a letter. {marshal} puts sixty men on the roofs. They have to come from the east stair, and the east stair has been told.` },
  ],
});

// ------------------------------------------------------------------- who is on the wall
wall({ who: 'Captain Lorimer', when: S => kept(S), text: 'Captain Lorimer has the north gate. Tonight the gate book says "Shut." She has left room for the rest.' });
wall({ who: 'Captain Lorimer', when: S => flag(S, 'lorimer') === 'gone', text: 'There is a grey-haired woman in the rank by the north gate. She has been over twice to try the bar.' });
wall({ who: 'The gate book', when: S => flag(S, 'lorimer') === 'hanged', text: 'The gate book is still on its shelf. The last line in it is Captain Lorimer\'s. Shut, it says. All in.' });
wall({ who: 'Blackmere', when: S => ['face', 'send', 'trial'].indexOf(chose(S, 'harcourt_how')) >= 0, text: 'Twenty-two have come from Blackmere, one out of every house. They weren\'t chosen. They stand together, and don\'t talk.' });
wall({ who: 'Blackmere', when: S => chose(S, 'harcourt_how') === 'keep', text: 'You sent to Blackmere for men. The rider knocked at twenty-two doors. He could hear them, inside, waiting for him to go.' });
wall({ who: 'Lord Harcourt', when: S => flag(S, 'harcourt_end') === 'wall', text: 'Lord Harcourt is on the north side of the gate, with his spear. He hasn\'t asked to come in.' });
