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
  id: 'harcourt_comes', kind: 'story', outside: true, title: 'A lord brings you seventy riders', scene: 'wall', speaker: 'petitioner', speakerName: 'Lord Harcourt of Blackmere', order: 5, long: true,
  trigger: S => S.t >= 12 && S.t <= 19 && !!chose(S, 'feast_toast') && S.t > seen(S, 'feast_toast') + 1,
  text: S => `After dark, seventy riders came up to the north gate of your capital, every one with a burning torch. Captain Lorimer, who has guarded that gate for twenty years, shut it and told her archers to aim.\nThen one man walked up alone, with empty hands. He is Lord Harcourt of Blackmere, a valley in the north. "I gave them torches so that you could count them," he says. "They are a present for your army. ` +
    (S.dread >= 60 ? `People say that you are hard. That is why I came."` : `Killers came to your Feast, I hear, and you are still here."`) + ` He doesn't ask for anything in return.`,
  options: [
    { id: 'take', label: 'Accept the riders and thank him', hint: 'No other lord has sent you a single man since the Feast.',
      effects: [{ unit: 'riders', sure: true }, { lords: 4,
      why: "One of them has shown that he trusts you, and the others follow." }], hidden: [{ flag: 'harcourt', v: 'welcome' }, { later: 'harcourt_quietly', in: 2 }],
      advocate: 'marshal', outcome: `Harcourt walks down the line and tells each of the seventy, by name, whom he serves from now on. At supper he talks to you about roads and winter grain, and he listens to your answers. When you look up, everybody else has gone to bed.`,
      council: {
      marshal: ["They are trained and well fed. They will fight for us tomorrow, if we need them.", "It will take half a year before they obey anybody but Harcourt.", "Harcourt had told each of them, by name, to obey you. They did it at once."],
      whisperer: ["He's too polite. I'd like to know what he does when nobody is watching.", "I can't find one bad word about him. He is just what he seems to be.", "Nobody had said a bad word about him, because nobody from Blackmere dared to say anything.", 'harcourt_how'],
    } },
    { id: 'cost', label: 'Ask him what he wants for them', hint: 'You keep the riders. You also keep an eye on him.',
      effects: [{ unit: 'riders', sure: true }, { honor: 2 }], hidden: [{ flag: 'harcourt', v: 'watched' }, { later: 'harcourt_quietly', in: 2 }],
      outcome: `He wants nothing, says Harcourt. "People will tell you to beware of a man who wants nothing. You should listen to them." He gives his sword to Captain Lorimer before she has asked for it. She makes him walk in front of her all the same.`,
      council: { whisperer: ["He will say that he wants nothing, and you won't get any more out of him.", "Ask him straight, and he will name his price. They always do.", "He had expected the question. He had even brought the warning about himself along."] } },
    { id: 'home', label: 'Send the seventy home', hint: 'Your people are afraid of lords with armed men.',
      effects: [{ commons: 5,
      why: "No lord's soldiers will sleep in their town." }, { honor: 2 }, { lords: -4,
      why: "You turned a lord's present away at the gate." }], hidden: [{ flag: 'harcourt', v: 'watched' }, { later: 'harcourt_quietly', in: 2 }],
      advocate: 'whisperer', outcome: `Harcourt gives one order, and the torches go back up the hill in a long line. He isn't offended. He only asks if he himself may stay for a while, with one servant, in case he can be useful. You can't think of a reason to refuse.`,
      advice: { whisperer: "I've asked everywhere, {grace}, and nobody will tell me anything about him. I don't like that." },
      council: { chancellor: ["The town will sleep better. The other lords will say that you don't trust them.", "He will go home insulted, and we'll never see him again.", "He wasn't insulted. The riders had only been his way in. What he wanted was a room here."] } },
  ],
});

// ------------------------------------------------------------------- the word
decision({
  id: 'harcourt_quietly', kind: 'chain', title: 'The rebels have paid their taxes', scene: 'council', speaker: 'petitioner', speakerName: 'Lord Harcourt of Blackmere', order: 5, urgent: true, cause: false,
  text: `The villages around Blackmere refused to pay taxes. They broke the arms of a tax collector. Lord Harcourt, whose valley it is, offered to take care of it.\nNow seventeen bags of money stand on your table: all that they owed you, and next year's taxes as well. {chancellor}, who looks after your money, has counted it twice. "How did you do it?" you ask. "Quietly," says Harcourt. He waits, in case you have another question.`,
  options: [
    { id: 'thank', label: 'Thank him', hint: 'The money is all there, and the villages are calm.',
      effects: [{ gold: 110, scale: true, sure: true }, { unrest: -6, p: 'all' }, { lords: 4,
      why: "One of them has ended a revolt that frightened all of them." }], hidden: [{ flag: 'harcourt', v: 'trusted' }, { later: 'harcourt_how', in: 3 }],
      advocate: 'chancellor', outcome: `Harcourt bows, and nobody asks him anything else. The bags go down into your vault. Around Blackmere the roads are safe again, for tax collectors too. That night you sleep until it is light. You haven't done that since the Feast.`,
      advice: { chancellor: "It's all there, {grace}, to the last penny. I can find nothing wrong with the numbers." },
      council: {
      whisperer: ["You'll wish that you had asked. Not one letter has come out of Blackmere this month.", "Villages give in all the time. Somebody will have talked sense into them.", "A man from Blackmere walked all the way here to tell you what had been done to them.", 'harcourt_how'],
    } },
    { id: 'ask', label: 'Ask him what he did', hint: 'He would tell you. He is waiting for the question.',
      effects: [{ gold: 110, scale: true, sure: true }, { honor: 2 }, { lords: -2,
      why: "They think that you should have thanked him, and not questioned him." }], hidden: [{ flag: 'harcourt', v: 'watched' }, { later: 'harcourt_how', in: 1 }],
      advocate: 'whisperer', outcome: `"I let every house make a choice," says Harcourt. "They made it themselves. It took one afternoon." Then he waits for your next question. {chancellor} has stopped writing. The supper bell rings, and everybody at the table is glad to stand up. You haven't asked what the choice was.`,
      council: { whisperer: ["He will answer exactly what you ask him, and not one word more.", "He'll tell us the whole story. Men like to talk about their successes.", "He doesn't lie, and he doesn't hide anything. He waits to be asked, and nobody likes to ask."] } },
    { id: 'back', label: 'Send the money back', hint: 'They broke a man\'s arms rather than pay. Something has frightened them.',
      effects: [{ honor: 3 }, { commons: 4,
      why: "The other villages have heard that you tried to give taxes back." }, { lords: -6,
      why: "They live on taxes. You tried to return some." }], hidden: [{ gold: 110, scale: true }, { flag: 'harcourt', v: 'watched' }, { later: 'harcourt_how', in: 2 }],
      advocate: 'warden', outcome: `A week later all seventeen bags are back in your yard. The carter had knocked at every door and told the people that the money was theirs again. "They went down on their knees," he says. "They begged me to take it away before anybody saw it."`,
      council: { warden: ["They won't dare to touch it, child. People who break arms don't pay a year ahead.", "They'll weep for joy, child, and they'll bless your name at every table.", "They were sure that Harcourt would come back if they kept a single coin."] } },
  ],
});
// what went to Blackmere, for anyone who reads the bill
decision({
  id: 'short_lengths', kind: 'petition', act: [2], title: 'Twenty-two short ropes', scene: 'hall', speaker: 'petitioner', speakerName: 'A ropemaker', weight: 40,
  when: S => !!chose(S, 'harcourt_quietly') && !chose(S, 'harcourt_how') && seen(S, 'no_village') < 0,
  text: `A ropemaker wants to be paid. Lord Harcourt ordered ropes from her in your name, and she reads you the order: "Twenty-two new ropes, ten feet each. Bring them to Blackmere by Friday, after dark, by the back lane."\nNobody uses ropes as short as that. And it was the same week in which the villages around Blackmere gave up their revolt and paid you everything. She hasn't noticed that. She only wants her money.`,
  options: [
    { id: 'pay', label: 'Pay her', hint: 'It is a small bill, and you do owe it.',
      effects: [{ gold: -20 }, { commons: 3,
      why: "She tells the whole market that you pay your bills." }],
      advocate: 'chancellor', outcome: `She counts the money, thanks you, and hopes that you will think of her another time. Your clerk puts the order into the drawer with the other bills of that month. It has your name at the top, and he has written PAID across it.`,
      council: { chancellor: ["She'll be pleased, and the order will stay in our books with your name on it.", "She will be back with another bill, now that she knows that we pay.", "There was never a second order. Nobody at Blackmere needed any more rope."] } },
    { id: 'why', label: 'Ask what the ropes were for', hint: 'She must have wondered about it as well.',
      effects: [{ honor: 3 }, { lords: -2,
      why: "They hear that you ask tradespeople questions about a lord." }],
      outcome: `She did ask, says the ropemaker. Harcourt's man told her that they were for twenty-two people, and that each of them needed their own. She had thought that he meant their cows. Then she hears what she has just said. She puts the bill down and leaves without her money.`,
      council: { whisperer: ["She knows more than she thinks she does. You won't enjoy hearing it.", "It's only rope. She'll say that it was for tying up cattle.", "She had thought so too, until she said it aloud in front of you."] } },
    { id: 'his', label: 'Send the bill to Lord Harcourt', hint: 'He gave the order. He will know what it was for.',
      effects: [{ lords: 3,
      why: "He tells them that you leave such things to him." }],
      outcome: `Harcourt pays it the same day. He sends you a polite note: he is sorry that you were troubled with it, and from now on such bills will go straight to him. After that there are fewer papers on your desk in the morning.`,
      council: { chancellor: ["He'll pay at once. And the next bill of that kind won't even reach your desk.", "He will be embarrassed, and he'll come and explain what he bought.", "You hadn't asked him for an explanation. So he only sent the money."] } },
  ],
});

// ------------------------------------------------------------------- the afternoon
decision({
  id: 'harcourt_how', kind: 'chain', title: 'How Lord Harcourt kept the peace', scene: 'window', speaker: 'petitioner', speakerName: 'A man from Blackmere', order: 3, urgent: true, long: true, cause: false,
  text: (S, c) => `Lord Harcourt ended the tax revolt at Blackmere without a single soldier. ` + (c.k === 'ask' ? `He told you that every house had made a choice. Now a man from Blackmere has come to tell you what the choice was.` : `He told you only that it was done "quietly". Now a man from Blackmere has come to tell you how.`) +
    `\nHarcourt ordered every house in the village to choose one of its own people to hang, and gave them until dark. There are twenty-two houses. "We chose my father," the man says. "He put his hand up. Next door chose the son's wife. She had only lived there since spring. We don't visit each other now. They would ask how we chose."`,
  options: [
    { id: 'keep', label: 'Keep Harcourt at your side', hint: 'His way worked. Three more valleys still owe you taxes.',
      effects: [{ gold: 90, scale: true }, { unrest: -10, p: 'all', why: 'Everybody has heard what happened at Blackmere.' }, { lords: 6,
      why: "He brings in their rents as well, and they don't have to know how." }, { honor: -7 }], hidden: [{ flag: 'harcourt', v: 'trusted' }],
      advocate: 'chancellor', outcome: `You give the man supper and a bed. In the morning he is gone, and nobody has slept in the bed. That month three more valleys pay their taxes before anybody asks them to. Harcourt brings you the figures. You don't mention the man, and neither does he.`,
      council: { chancellor: ["More valleys will pay without being asked, as soon as they have heard about this.", "Blackmere will rise again, and this time the whole north will join them.", "Nobody at Blackmere trusts his neighbour any more. Nobody starts a revolt alone."] } },
    { id: 'face', label: 'Confront Harcourt with it', hint: 'He stays at your court. But he will know that you know.',
      effects: [{ honor: 4 }, { commons: 3,
      why: "It gets out that you said it to his face." }, { lords: -4,
      why: "He had put down a revolt for you, and you called him a murderer." }], hidden: [{ flag: 'harcourt', v: 'watched' }],
      outcome: `Harcourt doesn't deny it. "Twenty-two dead," he says. "Your soldiers would have killed two hundred." Then he explains how it is done. "First I asked for a child. Every house refused. After that they were quicker. People will do almost anything, if you let them refuse something first."`,
      council: { whisperer: ["He will admit everything, and he won't be sorry.", "He'll deny it, or he'll blame one of his men.", "He had nothing to hide. In his eyes it was good work, and he was glad to explain it."] } },
    { id: 'send', label: 'Send him far away', hint: 'He would command your south road. It would look like an honour.',
      effects: [{ gold: -25, scale: true, why: "He needs guards for that road, and they have to be paid." }, { commons: 3, why: "They are glad to see him leave." }, { lords: -2, why: "They liked to have him at court." }], hidden: [{ flag: 'harcourt', v: 'sent' }],
      advocate: 'marshal', outcome: `Harcourt thanks you and leaves within the week. You find a paper on your desk, ready to be signed: how many guards the south road needs, who pays them, and whom they obey. They obey him. He has only written it to save you the trouble, he says.`,
      council: { marshal: ["He will go without a word. But he'll soon have men of his own down there.", "He can't do any harm there. What does a man do with an empty road?", "An empty road needs guards, and he had written down himself whom they should obey."] } },
    { id: 'trial', label: 'Put him on trial', hint: 'By law a lord is judged by twelve other lords.',
      effects: [{ commons: 7,
      why: "All twenty-two names were read out in your hall." }, { honor: 5 }, { lords: -10,
      why: "You put a lord on trial for what he did to farmers." }], hidden: [{ flag: 'harcourt', v: 'justice' }],
      advocate: 'warden', outcome: `The twelve lords don't need long. A lord may hang the people on his own land, they say. Harcourt only has to stay on his own land from now on. That is Blackmere. The man who came to tell you asks if he can stay here.`,
      council: { warden: ["The lords will let him go, child. But the people will have heard every name read out.", "Nobody on earth could listen to this, child, and let that man go free.", "The judges were lords. Every one of them wanted to keep the right to hang his own farmers."] } },
  ],
});
decision({
  id: 'no_village', kind: 'petition', act: [2], title: 'She won\'t say where she is from', scene: 'hall', speaker: 'petitioner', speakerName: 'A weaver', weight: 3,
  when: S => !!chose(S, 'harcourt_how') && S.t > seen(S, 'harcourt_how') && seen(S, 'short_lengths') < 0,
  text: `A weaver wants to live in your capital. Your clerk has to write down her name, her trade and where she comes from, or nobody may rent her a room. She has told him the first two. "Does it have to be a place?" she asks.\nYou understand why. At Blackmere, Lord Harcourt made every house choose one of its own people to hang. Nobody from there likes to say the name. And a long line behind her is listening.`,
  options: [
    { id: 'here', label: 'Write down your capital', hint: 'She gets a room. If she falls sick, the town must pay for her.',
      effects: [{ commons: 4,
      why: "Everybody in the line had seen how frightened she was." }, { gold: -15, why: 'The town puts some money aside for everybody who lives here.' }],
      advocate: 'warden', outcome: `She rents a room above a candle shop. She pays on time, and she bothers nobody. She lives alone, the shopkeeper says. But she asked him for two beds, and every morning she makes both of them.`,
      advice: { warden: "She's here, child. So she's from here. Write that down." },
      council: { liora: ["She'll be a good neighbour. And the people in that line saw how you treated her.", "She'll tell us the whole story, as soon as she feels safe here.", "She has never told anybody. The shopkeeper only knows about the second bed."] } },
    { id: 'ask', label: 'Ask her again, gently', hint: 'It is only one word. But she would have to say it aloud.',
      effects: [{ honor: 3 }, { commons: -2,
      why: "Now they all know it, and nobody wants to rent her a room." }],
      outcome: `She says it so quietly that the clerk has to ask twice. "Blackmere." An old man behind her takes off his cap. But the woman next to him picks up her little boy, and goes to stand in the other line.`,
      council: { whisperer: ["The whole line will hear it. Some will pity her, and some will keep away from her.", "It will do her good to say it, and people here are kind.", "They had heard what the houses of Blackmere did. They don't want to live next door to one."] } },
    { id: 'rule', label: 'Turn her away', hint: 'It is the law. Every town pays for its own poor.',
      effects: [{ lords: 3,
      why: "They don't want their farmers to run away and find rooms here." }, { gold: 10, why: 'The town doesn\'t have to put any money aside for her.' }, { commons: -4,
      why: "The whole line watched her go back out into the street." }],
      advocate: 'chancellor', outcome: `She says that she understands. The clerk crosses out her name. When he calls the next two people in the line, they have left as well. The guard at the door had asked them where they came from, and they wouldn't tell him either.`,
      council: { chancellor: ["We'll save some money, and more than one of them will leave with her.", "She will remember the name of her village soon enough, when she needs a bed.", "She hadn't forgotten it. She would rather sleep in the street than say it."] } },
  ],
});

// ------------------------------------------------------------------- three pages
// a house that might want to buy a gate: alive, and nobody's ally
const buyer = S => ['dravane', 'merrow', 'sarn', 'varkald'].filter(h => ['war', 'truce', 'peace', 'pact'].indexOf(status(S, h)) >= 0)[0] || null;
decision({
  id: 'harcourt_letter', kind: 'story', title: 'A letter accuses your gate captain', scene: 'council', speaker: 'petitioner', speakerName: S => (away(S) ? 'A letter in the night' : 'Lord Harcourt'), order: 4, urgent: true, long: true, patient: 25,
  trigger: S => S.t >= 22 && S.t <= 27 && !!chose(S, 'harcourt_how') && S.t > seen(S, 'harcourt_how') + 1,
  setup: S => ({ h: buyer(S) }),
  text: (S, c) => `Captain Lorimer has guarded the north gate for twenty years. She carried you along the wall on her shoulders when you were five. Every night her page in the gate book ends: "Shut. All in."\n` +
    (at(S) === 'sent' ? `Now Lord Harcourt, whom you sent to the south road, has sent you a letter that he found.` : at(S) === 'justice' ? `Now Lord Harcourt, whom you put on trial for Blackmere, has sent you a letter that he found.`
      : chose(S, 'harcourt_how') === 'face' ? `Now Lord Harcourt, whom you never forgave for Blackmere, has put a letter in front of you.` : `Now Lord Harcourt, who keeps the peace for you, has put a letter in front of you.`) +
    ` It is in her handwriting, three pages long. In it she offers to open the gate to ` + (c.h ? `your rival {leader}` : `a company of hired soldiers`) + `, and names her price. ` +
    (away(S) ? `"You have no reason to believe me," he has written below. "Compare the handwriting."`
      : at(S) === 'watched' ? `"I know that you don't trust me," he says. "Compare the handwriting."` : `"I wish that it were anybody else," he says. "Compare the handwriting."`),
  options: [
    { id: 'hang', label: 'Hang her', hint: 'That is the law for anybody who sells a gate.',
      effects: [{ dread: 6 }, { lords: 6,
      why: "They like a ruler who doesn't spare old friends." }, { commons: -5,
      why: "Everybody in that part of the town had known her for twenty years." }], hidden: [{ flag: 'lorimer', v: 'hanged' }, stands('trusted'), { later: 'harcourt_gate', in: 2 }],
      outcome: `She is hanged at her own gate at first light, in front of her guards. Nobody has told her about the letter, so she can't say that it isn't hers. She only asks you one thing. "Who is looking after the gate?" You hadn't thought about that.`,
      council: { marshal: ["Her guards will never believe that she did it. And we have nobody like her.", "It will be a hard morning. But after that the gate will be safe.", "From that day on, one of Harcourt's clerks was sitting in her office.", 'harcourt_gate'] } },
    { id: 'dismiss', label: 'Take the gate away from her', hint: 'She lives. You don\'t have to say what you have read.',
      effects: [{ lords: 4, why: "They say that you have been careful." }, { do: 'ready', k: 'walls', n: -3 }], hidden: [{ flag: 'lorimer', v: 'gone' }, stands('trusted'), { later: 'harcourt_gate', in: 2 }],
      advocate: 'chancellor', outcome: `She takes the key off her belt and gives it to you. It is still warm. She waits for you to tell her why, and you don't. So she walks out through the north gate, stands there until she has heard it locked behind her, and goes.`,
      council: { chancellor: ["It's the careful way. But nobody else knows that gate as well as she does.", "Any sergeant can lock a gate. In a week nobody will notice the difference.", "Captain Lorimer knew every bolt of it, and every face that came through. The new man knew neither."] } },
    { id: 'tear', label: 'Tear the letter up', hint: 'You have known her all your life. You don\'t need to ask.',
      effects: [{ honor: 3 }, { lords: -5,
      why: "They say that you forgive treason if you like the traitor." }], hidden: [{ flag: 'lorimer', v: 'kept' }, { later: 'harcourt_gate', in: 2 }],
      advocate: 'marshal', outcome: S => (away(S) ? `You burn the pieces, and nobody else has seen them. At ten the gate book comes up to you, as always. "Shut. All in." You don't tell her about the letter. At the end of the week she asks {marshal}, your marshal, if she has done something wrong.`
      : `Harcourt picks up the pieces from the floor, every one of them, and puts them in his pocket. "I hope that you're right about her," he says. At ten the gate book comes up to you, as always. "Shut. All in." You don't tell her about the letter.`),
      council: { marshal: ["She will go on guarding that gate. The lords will call you blind.", "The lords will understand. Everybody at court knows what she is worth.", "Somebody had told the lords about the letter before you had even read it."] } },
    { id: 'show', label: 'Let her read it', hint: 'In front of you, all three pages.',
      effects: [{ honor: 4 }, { lords: -5,
      why: "You believed a gatekeeper, and not a lord." }], hidden: [{ flag: 'lorimer', v: 'kept' }, stands('watched'), { later: 'harcourt_gate', in: 2 }],
      advocate: 'whisperer', outcome: S => (away(S) ? `She stops at the second page. "That's my handwriting," says Captain Lorimer, and she has gone white. "But I never wrote it. I've never written a letter in my life." Then she remembers. "Lord Harcourt borrowed my old gate books when he first came here. He admired them, he said."`
      : `She stops at the second page. "My handwriting," says Captain Lorimer, and goes white. "But I never wrote this." Then she remembers who borrowed her old gate books: Lord Harcourt. He is horrified. One of his clerks must have forged it, he says. He throws the man out that evening.`),
      council: { whisperer: ["She'll say that it isn't hers. And I think that she'll know whose it is.", "She'll swear that it isn't hers. They all do, and we won't be any wiser.", "She remembered who had borrowed twenty years of her handwriting."] } },
  ],
});

// ------------------------------------------------------------------- what she had been standing between
decision({
  id: 'harcourt_gate', kind: 'chain', outside: true, title: S => (kept(S) ? 'He asks too much about your gate' : 'Thirty-three people have vanished'), scene: 'wall', speaker: 'petitioner', speakerName: S => (kept(S) ? 'Captain Lorimer, guard of the gate' : 'Hal, a boy of fifteen'),
  order: 4, urgent: true, long: true, cause: false,
  text: (S, c) => (kept(S)
    ? `Captain Lorimer, who guards your north gate, asks you to walk along the wall with her. She doesn't say a word until nobody can hear you.\n"One of Lord Harcourt's clerks buys beer for my guards," she says then. "He asks them when you ride out, {grace}, and through which gate. He asks how long it takes to lock it from the inside. He has never asked how long it takes to open it." ` +
      (c.k !== 'show' ? `You have never told her about the letter in her handwriting.` : away(S) ? `Neither of you has forgotten who borrowed her old gate books.` : `It isn't the clerk whom Harcourt threw out because of the forged letter. This is another one.`)
    : `Since you ` + (flag(S, 'lorimer') === 'hanged' ? `hanged Captain Lorimer` : `sent Captain Lorimer away`) + `, nobody has brought you the gate book. At midnight you go down to the north gate to see why. A boy called Hal is sitting on her stool. One of Lord Harcourt's clerks has her office.` + (away(S) ? ` Harcourt sent him, to help you.` : ``) + `\n"People come from the north to talk to you," says Hal. "The Captain used to take them up. Now the clerk asks them where they're from, and they have to go in through that door." Hal has counted thirty-three of them. "They don't come out again."`),
  options: [
    { id: 'self', label: S => (kept(S) ? 'Tell the clerk the wrong hours' : 'Let everybody come to you'), hint: S => (kept(S) ? 'Then you will see who comes to the gate, and when.' : 'At any hour, without the clerk. And you look for the thirty-three.'),
      effects: [{ lords: -5, if: S => !kept(S),
      why: "Some of them know that clerk well, and they don't like your questions." }, { lords: -5, if: kept, why: 'Some of them know that clerk well, and they have heard of your trick.' }, { commons: 5, if: S => !kept(S), why: "Anybody can knock at your gate again." }, { do: 'ready', k: 'walls', n: 5, if: kept, why: 'Your guards know now that somebody wants to get in.' }], hidden: [stands('watched')],
      outcome: S => (kept(S) ? `Captain Lorimer writes the false hours herself, all of them twenty minutes late, and her guards sell them to the clerk for beer. Every night for a month a rider comes in the dark and tries the gate. Every night he is twenty minutes too late.`
      : `The first is a woman who has come about a well. You ask her if she knows where the thirty-three are. There is a barn on the road to Blackmere, she says. Your riders find it empty. Somebody has just painted the walls white. Under the paint there is blood.`),
      council: S => (kept(S) ? { marshal: ["Somebody will try that gate in the dark, and he will come too late.", "The clerk will see through it in a day, and they'll change their plan.", "The clerk had never stood guard in his life. He wrote down whatever the guards told him."] }
      : { whisperer: ["You won't like what you find. And some of your lords won't like it that you looked.", "We'll find them all in some inn, waiting for an answer.", "Whoever went in through that door was put on a wagon at the back, before it got light."] }) },
    { id: 'seize', label: 'Arrest the clerk', hint: 'He knows names. Lord Harcourt will know that you have him.',
      effects: [{ dread: 4 }, { commons: 3,
      why: "People who came to the gate had been afraid of him." }, { lords: -5,
      why: "They say that a lord's servant isn't safe in your cells." }], hidden: [stands('watched')],
      advocate: 'whisperer', outcome: `The clerk is put into your deepest cell, to be questioned in the morning. In the morning he is dead, and the door is still locked. The jailer, who has three girls, says that he heard nothing. He doesn't look at you. Lord Harcourt pays for the funeral.`,
      council: { whisperer: ["He'll never get to tell us anything. Somebody will make sure of that.", "By tomorrow evening we will have every name that he knows.", "Somebody had talked to the jailer before we could talk to the clerk. The jailer has three girls."] } },
    { id: 'leave', label: S => (kept(S) ? 'Tell Harcourt about his clerk' : 'Go back to bed'), hint: S => (kept(S) ? 'The man works for him. He ought to deal with it himself.' : away(S) ? "You're tired. The clerk will have his reasons." : "You're tired. Lord Harcourt takes care of such things for you."),
      effects: [{ lords: 5,
      why: "Lord Harcourt tells them that you trust him, and it reassures them." }, { gold: 45, scale: true, if: kept, why: 'Harcourt has paid you for the trouble that his clerk made.' }, { gold: 45, scale: true, if: S => !kept(S), why: 'People used to come through that gate to ask you for help. Nobody asks you now.' }, { unrest: -8, p: 'seat', why: 'Nobody dares to complain any more.' }], hidden: [stands('trusted')],
      outcome: S => (kept(S) ? (away(S) ? `Harcourt writes back at once. He is ashamed of it, he says.` : `Harcourt is ashamed of it, he says.`) + ` By evening the clerk is gone, and nobody tells you where. But two of the guards who had talked to Captain Lorimer about it don't come to work that night. They don't come on any other night either.`
      : `Hal lights your way back to the stairs. That month he counts nineteen more who go in through that door and don't come out. You don't ask him. You ride, you read, and you go to bed early. Your lords tell you that you have never looked so well.`),
      council: S => (kept(S) ? { marshal: ["The clerk will disappear. I'm afraid that he won't be the only one.", "He will punish the man himself. He is proud, and this is an embarrassment to him.", "He wasn't embarrassed. He only wanted to know which of the guards had talked."] }
      : { whisperer: ["You'll have your peace and quiet. The next ones who knock will vanish too.", "They have been sent home with a few coins. We won't hear of it again.", "Nobody had been sent home. Nobody in the north has seen them since."] }) },
  ],
});

// ------------------------------------------------------------------- you needn't see any of it
decision({
  id: 'harcourt_offers', kind: 'story', outside: true, title: 'Harcourt offers to rule for you', scene: 'council', speaker: 'petitioner', speakerName: 'Lord Harcourt of Blackmere', order: 3, urgent: true, long: true,
  trigger: S => S.t >= 25 && S.t <= 30 && !!chose(S, 'harcourt_gate') && S.t > seen(S, 'harcourt_gate') + 1,
  text: S => `It is past midnight when Lord Harcourt closes your door. ` + (at(S) === 'sent' ? `You had sent him away to the south road. ` : at(S) === 'justice' ? `He isn't allowed to leave Blackmere, and he has come all the same. `
    : chose(S, 'harcourt_gate') === 'seize' ? `Neither of you mentions his clerk, who died in your cell. ` : chose(S, 'harcourt_letter') === 'show' ? `You have had him watched since the false letter. `
      : chose(S, 'harcourt_how') === 'face' ? `You told him once what you think of Blackmere. ` : ``) +
    `"You do this well, and it is killing you," he says.\n"Give me the courts, the gate and the treasury. I'll put two hundred more men on your wall. People have to be sacrificed, {grace}. It is being done badly now, by somebody who can't sleep. I would choose them. You would never have to see it." At Blackmere he had one person hanged out of every house.`,
  options: [
    { id: 'all', label: 'Give him everything', hint: 'Two hundred men for you, and a good night\'s sleep.',
      effects: [{ unit: 'menatarms', n: 2, sure: true }, { do: 'ready', k: 'host', n: 6 }, { unrest: -12, p: 'all', why: 'Nobody dares to complain to his clerks.' }, { lords: 12, why: "He is one of them, and now he rules." }, { honor: -6 }], hidden: [{ flag: 'harcourt', v: 'trusted' }, { flag: 'harcourt_steward', v: 'all' }],
      outcome: `His men march in, two by two, and take over your wall. You sleep through the night. Only what he can't decide still comes to your desk, with the worst parts crossed out. Some mornings there is nothing on it at all, and you don't ask why.` },
    { id: 'gate', label: 'Give him only the gate', hint: 'He sends you some of the men. He gets a key.',
      effects: [{ unit: 'menatarms', sure: true }, { do: 'ready', k: 'host', n: 3 }, { lords: 4,
      why: "One of them has a key to your capital now." }, { honor: -2 }], hidden: [{ flag: 'harcourt', v: 'trusted' }, { flag: 'harcourt_steward', v: 'gate' }],
      outcome: S => `Harcourt only wants to be sure that the gate is locked at night, he says. ` + (kept(S) ? `Captain Lorimer can keep her post. ` : ``) + `His men arrive within the month, as he promised. "I've had a second key made," he mentions one evening, "to be safe." You nod.` },
    { id: 'no', label: 'Refuse', hint: 'He has dined with every lord you have, and they listen to him.',
      effects: [{ honor: 5 }, { lords: -9 }, { unrest: 5, p: 'all', why: 'When lords call their soldiers home, people begin to lock their doors.' }], hidden: [stands('watched')],
      outcome: `Harcourt isn't surprised. "I would have been glad to be wrong about you," he says, and closes the door without a sound. Before the month is over, two of your lords, Cade and Garrick, have called their soldiers home. Their letters use exactly the same words.` },
    { id: 'call', label: 'Call the guards', hint: 'He has just asked for your crown. Two guards are on the stairs.',
      effects: [{ dread: 5 }, { commons: 4,
      why: "They remember Blackmere, and they liked to see him led away." }, { lords: -12 }], hidden: [stands('watched')],
      outcome: `You shout, and nobody comes. "They will," says Harcourt, and waits with you. It takes far too long. When they come, they lead him away very politely. Two days later sixteen of your lords have sworn that he is innocent, and he is bowing to you in the hall again.` },
  ],
});

// ------------------------------------------------------------------- the gate, and the hand on it
decision({
  id: 'north_gate', kind: 'story', title: 'Your lords plan to lock you out', scene: 'window', speaker: 'petitioner', speakerName: 'Young Lord Peverell', order: 9, urgent: true, long: true,
  trigger: S => !!chose(S, 'act_three') && ((!!chose(S, 'in_case') && S.t > seen(S, 'in_case') && (S.t >= 32 || hostIn(S) <= 3)) || hostIn(S) <= 1),
  text: S => `You wake up at two in the morning. Young Lord Peverell, one of your lords, is standing by your bed, shivering.\n` +
    (met(S) ? `Six lords have a plan, he says, and he is one of them. When you ride out next time, they will lock the north gate behind you and leave you to the cold ones. They hope that this will save the town. "We're only frightened," he says. "None of us could have thought of it. There is a seventh. I don't dare to say his name. ` + (home(S) ? `Your sister has known it since Tuesday."` : `I should have come on Tuesday."`)
      : `Six of the lords have a plan, he says. When you ride out next time, they will lock the north gate behind you. Then they will try to make peace with the cold ones. "But nobody can make peace with them," he says. "I went and looked at them. I only said yes to hear the rest of the plan. ` + (home(S) ? `Your sister has known since Tuesday."` : `I should have come on Tuesday."`)),
  options: [
    { id: 'yard', label: 'Drag them out of their beds', hint: 'In their nightshirts, in front of all your guards.',
      effects: [{ lords: -9,
      why: "No lord forgets that he was laughed at in his nightshirt." }, { dread: 6 }, { manpower: 3 }], hidden: [{ flag: 'six_lords', v: 'yard' }, { later: 'what_she_knew', in: 0 }],
      outcome: S => `Six lords stand in the yard in their nightcaps, in front of all your guards. ` + (met(S) ? `You ask who the seventh is. None of them will tell you. One of them has wet himself. By morning they have run away to the south. Their soldiers stay here with you.` : `One of them is still holding the hot brick from his bed. You don't say a word. By morning they have run away to the south. Their soldiers stay here with you.`) },
    { id: 'gate', label: 'Make them defend the gate', hint: 'From the outside, with their own men.',
      effects: [{ do: 'ready', k: 'walls', n: 7 }, { lords: -5,
      why: "Six of them are standing outside in the snow." }], hidden: [{ flag: 'six_lords', v: 'gate' }, { later: 'what_she_knew', in: 0 }],
      outcome: `You thank the six for worrying so much about your gate. Since it is so dear to them, they may defend it, with their own men, on the north side. You will lock it behind them yourself. "For how long?" one of them asks. "Until I open it," you say.` },
    { id: 'bolt', label: 'Find out who would lock it', hint: 'Somebody at the gate must have been paid.',
      effects: [{ honor: 3 }], hidden: [{ flag: 'hal' }, { flag: 'six_lords', v: 'left' }, { later: 'what_she_knew', in: 0 }],
      outcome: S => (met(S) && !kept(S) && chose(S, 'harcourt_gate') ? `It is Hal, the boy who sits on Captain Lorimer's old stool.` : kept(S) ? `It is a boy called Hal, who has the gate while Captain Lorimer sleeps.` : `It is a carter's boy called Hal, who has the gate at night.`) +
      ` They gave him a silver penny, and he wears it on a string around his neck. You ask what he will do when they give him the order. "I don't know yet," says Hal.` },
  ],
});
decision({
  id: 'what_she_knew', kind: 'chain', title: S => (met(S) ? 'The name he was afraid to say' : 'The name that he left out'), scene: 'hall', speaker: S => (home(S) ? 'liora' : 'none'), order: 1, urgent: true, long: true, cause: false,
  when: S => home(S) || met(S),
  text: S => (!home(S)
    ? `In the morning a paper is lying under your door, in young Lord Peverell's handwriting. It is the plan of the lords who want to lock you out of your own town. One of them will talk to the guard. One will hold the horses. One will tell the people how bravely you died.\nThere are seven names, and not six. The seventh has been written, crossed out and written again. It is Lord Harcourt, who keeps the peace so quietly. Next to it stands what he will do: "Gives the order."`
    : `Your sister Liora is waiting on the stairs with a candle, fully dressed. ` + (met(S)
      ? (near(S) ? `She has a list of the lords who want to lock you out of your own town. "There are seven," she says. "Peverell was too frightened to tell you the last one. It's our helpful Lord Harcourt."\n"The cold ones get you, and he gets the south. He wants to make me queen and tell me what to do. He had even brought a crown, in a hat box. I said yes on Tuesday. I wanted to see who else would come."`
        : `She has a list of the lords who want to lock you out of your own town. "There are seven," she says. "The last one is our helpful Lord Harcourt." She holds out the list, but she doesn't let go of it.\n"He wanted to make me queen. He had brought a crown in a hat box. He said that I would be better than you. I had thought so myself. I've had this list since Tuesday."`)
      : (near(S) ? `She has a list of the lords who want to lock you out of your own town. "There are seven," she says. "Peverell will have told you six. He left out his uncle."\n"They want to make me queen. They had even brought a crown, in a hat box. I said yes on Tuesday. I wanted to see who else would come."`
        : `She has a list of the lords who want to lock you out of your own town. "There are seven," she says. "Peverell left out his uncle." She holds out the list, but she doesn't let go of it.\n"They wanted to make me queen. They said that I would be better at it than you. I had thought so too, until they began to bow to me. I've had this list since Tuesday."`))),
  options: [
    { id: 'thank', label: S => (home(S) ? 'Thank her' : 'Arrest Harcourt at once'), hint: S => (home(S) ? 'She could have told you on Tuesday. She has told you now.' : 'Before the other lords are awake.'),
      effects: [{ do: 'ready', k: 'host', n: 5, why: 'Now you know whose soldiers you can count on.' }, { manpower: 5, if: S => home(S) && near(S), why: 'These are the three hundred men whom the lords had sent for, to put your sister on the throne.' }], hidden: [{ inc: 'bond', if: home }, { later: 'harcourt_answers', in: 0 }],
      outcome: S => (!home(S) ? `Harcourt is already up and dressed, with his cloak over his arm. He has paid his servant and sent him home. "I thought that it would be Peverell who told you," he says. He gives his sword to the youngest of your guards.`
      : near(S) ? `"You would have done something noble," says Liora. "I needed them until Thursday. Every one of them has sent home for his soldiers, to put me on the throne. It's about three hundred men, and now they're ours." She blows out the candle. "They'll be so angry," she says.`
        : `Liora lets go of the list. "First I wanted to burn it," she says. "Then I wanted to use it. I've been walking up and down these stairs for days." She gives you the candle too. She had thought that you would shout at her.`) },
    { id: 'better', label: S => (home(S) ? 'Tell her that she would rule better' : 'Ride out through the gate'), hint: S => (home(S) ? 'The lords are right about that. You have thought so for years.' : 'At noon, as they planned. Your guards know, and he doesn\'t.'),
      effects: [{ commons: 3,
      why: "The guards were there, and by evening the whole town has heard of it." }], hidden: [{ inc: 'bond', if: home }, { flag: 'told_her_so', if: home }, { later: 'harcourt_answers', in: 0 }],
      outcome: S => (!home(S) ? `You are thirty steps outside when you hear the gate move. It closes a little, and then it stops. You turn around. Nobody has obeyed his order, so Lord Harcourt is pushing the gate himself. All your guards are standing behind him with their spears down.`
      : `Liora sits down on the stairs. "I know," she says. "I'd be so good at it. I'd hate every minute." After a while she asks, "Do you hate it?" You sit down next to her. By the time you have finished answering, the candle has burned down.`) },
    { id: 'stop', label: S => (home(S) ? 'Forbid her to do it again' : 'Ask Peverell why he joined them'), hint: S => (home(S) ? 'She let you ride in and out for days without a warning.' : 'He is still sitting on the stairs. He hasn\'t been to bed.'),
      effects: [{ dread: 2 }], hidden: [{ later: 'harcourt_answers', in: 0 }],
      outcome: S => (!home(S) ? `Lord Peverell begins to cry. "He asked about my cough," he says. "He remembered what I'd told him the time before. Nobody here does that. He asked if I was cold at night, and if I wanted it to stop." You send for Lord Harcourt.`
      : `Liora thinks about it, and then she says no. She would do it again tomorrow, and she won't promise you anything else. Then she goes up the stairs ahead of you with the candle. At the top she waits, so that you can see where to put your feet.`) },
  ],
});

// she was innocent, and now you know it: whoever sent her away sends for her, and the gate is as good as it was before
const BACK = { do: 'ready', k: 'walls', n: 3, if: S => flag(S, 'lorimer') === 'gone', why: 'You have sent riders after Captain Lorimer. The north gate is hers again.' };
// what you had given him out of your hands, you take back
const all = S => flag(S, 'harcourt_steward') === 'all', key = S => flag(S, 'harcourt_steward') === 'gate';
const YOURS = [{ do: 'ready', k: 'walls', n: 2, if: all, why: 'The courts, the gate and the treasury are yours again. His two hundred men stay on your wall, for now.' }, { do: 'ready', k: 'walls', n: 1, if: key, why: 'He has handed back his key to your gate.' }];
// ------------------------------------------------------------------- the times you didn't ask
// [weight, card, answer, what he says of it]: the three heaviest that are true of this reign, in the order in which they happened
const TOLD = [
  [5, 'harcourt_quietly', 'thank', () => `I told you that it was done 'quietly' at Blackmere, and you thanked me.`],
  [2, 'harcourt_quietly', 'ask', () => `I told you that Blackmere had made a choice. You didn't ask what it was.`],
  [6, 'short_lengths', 'pay', () => `You paid for twenty-two short ropes, and you didn't ask what they were for.`],
  [3, 'short_lengths', 'his', () => `You had the bill for my ropes in your hand, and you sent it to me.`],
  [7, 'harcourt_how', 'keep', () => `You heard what I did at Blackmere, and you kept me.`],
  [4, 'harcourt_how', 'send', () => `You heard what I did at Blackmere, and you gave me a road to guard.`],
  [10, 'harcourt_letter', 'hang', () => `You hanged Captain Lorimer for a letter that I had written. You never asked her.`],
  [8, 'harcourt_letter', 'dismiss', () => `You sent Captain Lorimer away for a letter that I had written. You never asked her.`],
  [2, 'harcourt_letter', 'tear', () => `You tore up my false letter about Captain Lorimer, and you never asked who made it.`],
  [9, 'harcourt_gate', 'leave', S => (kept(S) ? `Captain Lorimer warned you about my clerk, and you came straight to me with it.` : `A boy told you about thirty-three people, and you went back to bed. They are buried near Blackmere.`)],
  [7, 'harcourt_gate', 'seize', S => (kept(S) ? `My clerk died in your cell, and you let me pay for the funeral.` : `My clerk died in your cell, and you never looked for the thirty-three. They are buried near Blackmere.`)],
  [8, 'harcourt_offers', 'all', () => `You gave me the courts, the gate and the treasury, and went to sleep.`],
  [6, 'harcourt_offers', 'gate', () => `I mentioned a second key to your gate, and you nodded.`],
];
const unasked = S => {
  const l = TOLD.filter(x => chose(S, x[1]) === x[2]), best = l.slice().sort((a, b) => b[0] - a[0]).slice(0, 3);
  return l.filter(x => best.indexOf(x) >= 0).map(x => x[3](S));
};
decision({
  id: 'harcourt_answers', kind: 'chain', title: 'Lord Harcourt explains himself', scene: 'council', speaker: 'petitioner', speakerName: 'Lord Harcourt of Blackmere', order: 0, urgent: true, long: true, cause: false,
  when: met,
  text: S => {
    const l = unasked(S);
    return `Lord Harcourt wanted to lock you out of your own town and let you die. Now he is standing in front of you, and he denies nothing.\n` +
      (l.length ? `He tells you why he was so sure of you. "` + l.join(` `) + (S.dread >= 60 ? ` You would have done the same, only in the square."` : ` You only had to ask me."`)
        : `"I would have closed the gate myself," he says. "I wouldn't have left that to a boy. The others thought that you would get tired one day and leave everything to me. You never did. You asked, every single time." He looks at you for a while. "I would have been a good servant to a ruler who wanted to sleep."`);
  },
  options: [
    { id: 'block', label: 'Have him beheaded', hint: 'In the yard. Everybody will come to see it.',
      effects: [{ commons: 6,
      why: "Twenty-two houses at Blackmere had waited for this day." }, { dread: 5 }, { lords: -6,
      why: "If Harcourt can lose his head, so can they." }, BACK].concat(YOURS), hidden: [{ flag: 'harcourt', v: 'justice' }, { flag: 'harcourt_end', v: 'block' }, { later: 'harcourt_last', in: 0, if: S => hostIn(S) <= 0 }],
      outcome: `He asks if you will be there. You haven't decided yet. "You should be," says Lord Harcourt. "You ought to see one of them." So you stand in the front row, and you see it. It takes two strokes.`,
      council: { chancellor: ["The people will call it justice. Every lord will go home and lock his door.", "The lords will be glad that it's only him, and they'll stand by you.", "All of them had sat at his table. Each of them was wondering who would be next."] } },
    { id: 'wall', label: 'Send him out to fight', hint: 'With a spear, outside the north gate, when the cold ones come.',
      effects: [{ do: 'ready', k: 'host', n: 7, why: 'Your guards have seen what happens to a traitor.' }, { lords: -3,
      why: "It isn't how they think that a lord should die." }, BACK].concat(YOURS), hidden: [{ flag: 'harcourt', v: 'justice' }, { flag: 'harcourt_end', v: 'wall' }, { later: 'harcourt_last', in: 0, if: S => hostIn(S) <= 0 }],
      outcome: `Harcourt tries three spears and takes the second. He walks out through the north gate, and it is locked behind him. From the wall you can see him looking for the best place to stand. He leaves room for a man on each side of him. Nobody comes.`,
      council: { marshal: ["He will stand there and do it well. None of my men will stand next to him.", "He'll run, as soon as he hears the gate close.", "He has never run away from anything. That was the worst thing about him."] } },
    { id: 'south', label: 'Let him go south', hint: 'He keeps his life. He has soldiers and friends there.',
      effects: [{ lords: 9,
      why: "He is one of them, and you let him live." }, { honor: 3 }, { commons: -6,
      why: "He had twenty-two people hanged, and he rides away on a good horse." }, BACK].concat(YOURS), hidden: [{ flag: 'harcourt', v: 'sent' }, { flag: 'harcourt_end', v: 'south' }, { later: 'harcourt_last', in: 0, if: S => hostIn(S) <= 0 }],
      outcome: `It's a mistake, Harcourt tells you. He explains why, point by point, as he has always explained things to you. He has soldiers in the south. In a month he could be back with all of them. Then he bows, and leaves.`,
      council: { whisperer: ["He will use those men against us. He always does what he says.", "He's finished, and he knows it. He'll sit by the sea and grow old.", "Your grain came up from the south, and he was there before it.", 'harcourt_last'] } },
  ],
});

// ------------------------------------------------------------------- the last piece of advice
const south = S => flag(S, 'harcourt_end') === 'south' && S.t > seen(S, 'harcourt_answers');
const PRICE = [{ grain: -16, if: south, done: true, why: 'The carts were coming up from the south, and Harcourt was there.' }, { loseMen: 0.12, if: all, done: true, why: 'Harcourt\'s men have left your wall.' }, { gold: -110, scale: true, if: all, done: true, why: 'Harcourt\'s men took it with them.' }];
// how much there was for them to take
const LEFT = S => { const n = (S.res && S.res.gold) || 0; return n >= 30 ? ', with a chest of your gold' : n >= 1 ? ', with the last of your gold' : ''; };
// the readiness that an answer brings to the walls, less six if the bar of the gate has been sawn through
const WALLS = n => [{ do: 'ready', k: 'walls', n, if: S => !key(S) }, { do: 'ready', k: 'walls', n: n - 6, if: key }];
decision({
  id: 'harcourt_last', kind: 'story', title: 'Harcourt\'s last piece of advice', scene: 'wall', speaker: 'none', order: 2, urgent: true, long: true, cause: false,
  trigger: S => !!flag(S, 'harcourt_end') && hostIn(S) <= 0,
  text: S => ({
    block: `Lord Harcourt is dead, but he has left you a letter. `,
    wall: `Lord Harcourt has sent you a letter from the other side of the gate. `,
    south: south(S) ? `Lord Harcourt has written to you from the south. He calls himself Protector now, and has stopped your last grain carts on the road. ` : `Lord Harcourt is gone, but he has left you a letter. `,
  }[flag(S, 'harcourt_end')] || `Lord Harcourt has left you a letter. `) +
    `Thirty houses stand against the north wall, he writes. The cold ones will climb from their roofs onto the wall. Pull the houses down tonight, in the dark. Don't tell the families first. You have no time to argue.\n{marshal}, your marshal, has gone to look. Every word of it is true.` +
    (all(S) ? `\nHarcourt's own men were still on your wall. Last night they left${LEFT(S)}.` : key(S) ? `\nAnd on the last line Harcourt mentions that he has had the bar of your gate sawn through.` : ``),
  options: [
    { id: 'quiet', label: 'Do it his way, in the dark', hint: 'It would be finished by midnight. Nobody would be warned.',
      effects: WALLS(9).concat([{ commons: -7,
      why: "Thirty families woke up with soldiers in their bedrooms." }, { honor: -5 }], PRICE), hidden: [{ flag: 'harcourt_houses', v: 'quiet' }],
      outcome: `Your soldiers go down at dusk, with rags around their boots. By midnight the thirty houses are gone, just as Harcourt said. One old man wouldn't come out of his. You ask {marshal} how it went. "Quietly," says {marshal}.`,
      council: { marshal: ["The wall will be safe. The families will never forgive us for it.", "They'll be angry for a day. Then they will see that it saved them.", "Nobody had told them that it would save them. They only saw soldiers in the dark."] } },
    { id: 'ask', label: 'Go down and ask the families', hint: 'It would cost you the whole day. They might say no.',
      effects: WALLS(3).concat([{ do: 'ready', k: 'folk', n: 5, why: 'The families have moved into the castle, and they want to help.' }, { commons: 3,
      why: "You came to their doors yourself, and you asked." }], PRICE), hidden: [{ flag: 'harcourt_houses', v: 'asked' }],
      outcome: `One man shouts at you for an hour, and he is right. A woman says no and shuts her door. But the family next door climbs onto its roof and hands down the tiles. Then others begin too. By dark only five houses are standing. Hers is one of them.`,
      council: { liora: ["Most of them will help, if you tell them the truth. Not all of them.", "They'll all say no. Who would pull down their own house?", "They could see the wall from their windows. They had children to think of."] } },
    { id: 'burn', label: 'Burn the letter', hint: 'The thirty houses stay where they are. So does the danger.',
      effects: WALLS(-4).concat([{ honor: 3 }, { commons: 4,
      why: "The families feel safer than they have for weeks." }], PRICE), hidden: [{ flag: 'harcourt_houses', v: 'stand' }],
      outcome: `Thirty families go to bed in their own homes, and nobody tells them about the letter. {marshal} puts sixty soldiers on their roofs, to throw down whatever climbs up. They have to be taken from another part of the wall. That part has sixty men fewer now.`,
      council: { marshal: ["We'll have to guard those roofs, and I'll have to take the men from somewhere else.", "Those things can hardly walk. They won't climb anything.", "There are thousands of them. They don't have to climb well."] } },
  ],
});

// ------------------------------------------------------------------- who is on the wall
wall({ who: 'Captain Lorimer', when: S => kept(S), text: 'Captain Lorimer, who has guarded your north gate for twenty years, hasn\'t locked it yet. People are still coming in.' });
wall({ who: 'Captain Lorimer', when: S => flag(S, 'lorimer') === 'gone' && !flag(S, 'harcourt_end'), text: 'Captain Lorimer, whom you sent away and never told why, is back at the north gate. She has checked the lock twice.' });
wall({ who: 'Captain Lorimer', when: S => flag(S, 'lorimer') === 'gone' && !!flag(S, 'harcourt_end'), text: 'Captain Lorimer has her north gate again. You have told her about the letter. She only asked who had oiled the lock.' });
wall({ who: 'The gate book', when: S => flag(S, 'lorimer') === 'hanged', text: 'Nobody has written in the gate book since you hanged Captain Lorimer. The last line is in her handwriting: "Shut. All in."' });
wall({ who: 'Blackmere', when: S => ['face', 'send', 'trial'].indexOf(chose(S, 'harcourt_how')) >= 0, text: 'Twenty-two people have come from Blackmere, one from every house. Nobody made them choose this time.' });
wall({ who: 'Blackmere', when: S => chose(S, 'harcourt_how') === 'keep', text: 'You asked Blackmere for soldiers. Your rider knocked at all twenty-two doors. He heard people behind them, waiting for him to go.' });
wall({ who: 'Lord Harcourt', when: S => flag(S, 'harcourt_end') === 'wall', text: 'Lord Harcourt is standing outside the north gate, alone, with his spear. He hasn\'t asked to come in.' });
