// The council: who did it, the accusation, the Feast, and what becomes of everyone at the table afterwards.
// Spoilers throughout. See docs/spec/story.md, section 4. The guilty seat is S.traitor.seat, from the seed.
import { on } from '../core.js';
import { decision, wall } from '../events.js';
import { home, flag, who, chose, seen, rel, status, owns, shutIn } from '../data/storylib.js';
import { PERSON } from '../data/people.js';
import { HOUSE } from '../data/houses.js';
import { PROVINCES } from '../data/provinces.js';

const T = S => (S.traitor && S.traitor.seat) || 'chancellor';
const is = seat => S => !!S.traitor && S.traitor.seat === seat;
const isnt = seat => S => !(S.traitor && S.traitor.seat === seat);
const open = S => !!flag(S, 'ledger_open') && !(S.traitor && (S.traitor.exposed || S.traitor.struck));
const sits = (S, seat, id) => who(S, seat) === id;
const by = (S, o) => o[T(S)];                                   // pick by the guilty seat
const FIRST = { chancellor: 'Osric', marshal: 'Sir Brannoch', whisperer: 'Ilse', warden: 'Mother Thessaly' };
const PATRON = { chancellor: 'merrow', marshal: 'dravane', whisperer: 'sarn' };
const ID = { chancellor: 'osric', marshal: 'brannoch', whisperer: 'ilse', warden: 'thessaly' };
const SEATS3 = ['chancellor', 'marshal', 'whisperer'];
// how to speak of whoever sits in a seat: [he, him, his], [she, her, her], or [they, them, their] while a deputy sits there
const PRON = { he: ['he', 'him', 'his'], she: ['she', 'her', 'her'], they: ['they', 'them', 'their'] };
const pr = (S, seat) => PRON[(PERSON[who(S, seat)] || {}).pron] || PRON.they;
const Cap = s => s[0].toUpperCase() + s.slice(1);
// does everybody know by now which of them it was, and who paid for it?
const known = seat => S => is(seat)(S) && !!(S.traitor.exposed || S.traitor.struck);
const unknown = seat => S => !known(seat)(S);
// the order in which the three of them explain themselves changes with the reign
const turn = (S, n) => 5 + ((n + (S.seed || 0)) % 3);
const right = (S, c) => !!S.traitor && c.seat === S.traitor.seat;
const wrong = (S, c) => !right(S, c);
// a guess from somebody who is surely not the one: the first of these chairs that isn't the guilty one
const loyal = (S, ...seats) => seats.filter(s => s !== T(S))[0];

// ------------------------------------------------------------------- three explanations, one a season
// Each of them says the same thing in every reign. What the second option turns up is the only difference.
decision({
  id: 'osric_cup', kind: 'clue', title: 'Who washed the cup?', scene: 'council', speaker: 'chancellor', order: 8,
  trigger: S => open(S) && S.t >= turn(S, 0) && S.t <= 9 && sits(S, 'chancellor', 'osric'),
  text: `Your father drank hot milk from your mother's cup every night at ten. On the night he was killed, somebody washed it. You put the cup on the desk of Osric, your chancellor.\n"I did that," says Osric. "I found him on the stairs, after midnight, and sat with him for two hours. Then I went up and washed his cup. It was the last thing I could do for him." If there was something in the milk, it's gone.`,
  options: [
    { id: 'word', label: 'Believe him', hint: "He has kept your family's books for thirty years.",
      effects: [{ loyalty: 6, seat: 'chancellor' }], hidden: [{ clue: 'osric_says' }],
      outcome: `"Thank you," says Osric. He pushes the cup back to you, with the handle toward your hand. "For twelve years he let nobody touch it. I stood there with the cloth in my hand, and I thought: he'll be so angry with me."` },
    { id: 'maid', label: 'Ask the maid', hint: 'She was in that room at eleven. Osric will hear that you asked.',
      effects: [{ loyalty: -4, seat: 'chancellor' }], hidden: [{ clue: 'osric_says' }, { clue: 'cup_wet', if: is('chancellor') }, { clue: 'cup_table', if: isnt('chancellor') }],
      outcome: S => (is('chancellor')(S)
        ? `"At eleven the cup was on its shelf, {grace}," says the maid. "Washed, and still wet. I thought that he must be in a good mood, if he had let somebody wash it." At eleven. But Osric says that he washed it long after midnight.`
        : `"At eleven the cup was on the table by his chair, {grace}," says the maid. "Dirty, like every night. I'd never have touched it. We all knew better than that." So Osric has told you the truth about the cup.`) },
    { id: 'why', label: 'Ask why he never told you', hint: 'Your father has been dead for more than a year.',
      effects: [{ loyalty: -3, seat: 'chancellor' }, { honor: 2, why: 'You asked him to his face, and not behind his back.' }], hidden: [{ clue: 'osric_says' }],
      outcome: `"I meant to," says Osric. He opens a drawer. There is a whole bundle of letters in it, all of them to you. He never sent them. The first one begins: "I am sorry to have to tell Your Grace." The last one only says: "I washed his cup."` },
  ],
});
decision({
  id: 'brannoch_page', kind: 'clue', title: 'The guard who was sent away', scene: 'council', speaker: 'marshal', order: 8, long: true,
  trigger: S => open(S) && S.t >= turn(S, 1) && S.t <= 9 && sits(S, 'marshal', 'brannoch'),
  text: `On the night your father was killed, the guard on the stairs was sent away an hour early. You have found the page in the guard book. The order is in the handwriting of Sir Brannoch, your marshal.\n"Your father wanted it like that," says Brannoch. "Every night, for twelve years. The guard had to leave an hour early, and I wasn't to ask why. So I never asked. I wish I had."\nIf that's true, every page of that book must say the same.`,
  options: [
    { id: 'word', label: 'Believe him', hint: 'He once carried your father out of a battle.',
      effects: [{ loyalty: 6, seat: 'marshal' }], hidden: [{ clue: 'brannoch_says' }],
      outcome: `Brannoch nods. You are already at the door when he speaks again, without turning round. "I'd have gone down those stairs with him, you know," he says. "Every night. He only had to say so."` },
    { id: 'book', label: 'Read the other pages', hint: 'Twelve years of them. He will notice that the book is gone.',
      effects: [{ loyalty: -4, seat: 'marshal' }], hidden: [{ clue: 'brannoch_says' }, { clue: 'page_one', if: is('marshal') }, { clue: 'page_all', if: isnt('marshal') }],
      outcome: S => (is('marshal')(S)
        ? `You read all night. On every page, for twelve years, the guard stayed until the end of his watch and signed his name. He was sent away early only once: on the night your father was killed.`
        : `You read all night. He has told you the truth. Every night, for twelve years, the guard was sent away an hour early. On the first few pages Brannoch has put a small question mark beside it. After that he stopped.`) },
    { id: 'why', label: 'Ask if he never wondered', hint: 'Twelve years is a long time not to ask.',
      effects: [{ loyalty: -3, seat: 'marshal' }, { honor: 2, why: 'You asked him to his face, and not behind his back.' }], hidden: [{ clue: 'brannoch_says' }],
      outcome: `"Every night," says Brannoch. "You tell yourself that he's the King, and he'll have his reasons. And then one morning you carry him up those stairs." He holds out his arms, to show you how he carried him. "He weighed nothing," he says.` },
  ],
});
decision({
  id: 'ilse_key', kind: 'clue', title: "A key to your father's room", scene: 'council', speaker: 'whisperer', order: 8,
  trigger: S => open(S) && S.t >= turn(S, 2) && S.t <= 9 && sits(S, 'whisperer', 'ilse'),
  text: S => `Somebody burned all of your father's letters. Now Ilse, your spy, has come to you without being asked. She puts a small key on the table. It opens your father's room.\n"It was me, {grace}," she says. "He gave me that key in his last autumn. If anything happened to him, I was to go up and burn every paper he had.` +
    (flag(S, 'grate_swept') ? ` Later I swept the fireplace, too.` : ``) + ` He told me not to read them. I read one line."`,
  options: [
    { id: 'line', label: 'Ask her about that line', hint: 'It may be all that is left of his letters.',
      effects: [{ loyalty: 5, seat: 'whisperer' }], hidden: [{ clue: 'ilse_says' }, { clue: 'one_line' }],
      outcome: `"'It has to be all of them, or it is no use,'" says Ilse. "That was the line. I have thought about it for a year. All of what? I'd like to know that." She leaves the key on your table.` },
    { id: 'smith', label: 'Show the key to the locksmith', hint: 'He makes every key in this castle. Ilse will hear about it.',
      effects: [{ loyalty: -4, seat: 'whisperer' }], hidden: [{ clue: 'ilse_says' }, { clue: 'key_wax', if: is('whisperer') }, { clue: 'key_second', if: isnt('whisperer') }],
      outcome: S => (is('whisperer')(S)
        ? `The locksmith turns the key over twice. "That isn't one of mine," he says. "I made one single key for that room, and your father wore it on his belt. He still had it when they carried him up. Somebody has copied it in secret, with wax."`
        : `The locksmith knows it at once. "That's the second one," he says. "Your father came down here himself, that autumn, and waited while I made it. 'It's for Ilse,' he said." So that much is true.`) },
    { id: 'why', label: 'Ask why she never told you', hint: 'She tells you what everybody had for dinner. She never told you this.',
      effects: [{ loyalty: -3, seat: 'whisperer' }, { honor: 2, why: 'You asked her to her face, and not behind her back.' }], hidden: [{ clue: 'ilse_says' }],
      outcome: `"I was ashamed," says Ilse. "I didn't know that it was shame. I couldn't eat and I couldn't sleep, and I thought that I was sick. In the end I went to a healer. He told me what it was."` },
  ],
});

// ------------------------------------------------------------------- somebody at the table talks
decision({
  id: 'talker', kind: 'clue', title: 'Somebody at your table talks', scene: 'council', speaker: 'none', order: 6,
  trigger: S => open(S) && S.t === 8,
  setup: S => ({ seat: T(S) }),
  text: S => by(S, {
    chancellor: `A merchant from Heron's Quay, the harbour of House Merrow, wants to buy your barley. He offers you a price for all one thousand one hundred and forty sacks. You never told him how much you have. That night you go down with a candle, and count until three in the morning. There are exactly 1,140.\nOnly {chancellor}, {marshal} and {whisperer} know that number. One of them is selling your secrets to the Merrow Bank.`,
    marshal: `A soldier has run away from Queen Seraphine's army. He is seventeen, half starved, and tells you what they are training for. "They've built a gate in a field. Just the gate. We run at it in the dark. You have to lift it on the left, because it sticks."\nThat night you try your own back gate. You have to lift it on the left. Only {chancellor}, {marshal} and {whisperer} know that. One of them has told the Queen.`,
    whisperer: `The Luminary of Sarn, the holy man, has written you a very kind letter. Many young rulers have bad dreams about a staircase, he writes. It will pass. He is praying for you.\nYou have never told anybody about that dream. You said it out loud only once, alone in your bedroom, in the middle of the night, to your dog. Somebody was listening. Only {chancellor}, {marshal} and {whisperer} may enter that part of the castle.`,
  }),
  options: [
    { id: 'trap', label: 'Tell each of them a different lie', hint: 'Then wait, and see which of the three lies comes back to you.',
      effects: [], hidden: [{ flag: 'trap_set' }, { clue: 'talk_c', if: is('chancellor') }, { clue: 'talk_m', if: is('marshal') }, { clue: 'talk_w', if: is('whisperer') }, { later: 'one_comes_back', in: 1 }],
      req: S => (sits(S, 'chancellor', 'osric') && sits(S, 'marshal', 'brannoch') && sits(S, 'whisperer', 'ilse') ? null : 'You would need all three of them for that.'),
      outcome: `You speak to each of them alone. You tell Osric that your father wanted to sell the crown. You tell Brannoch that he had another child. You tell Ilse that he wanted to marry again. None of it is true. All three promise to keep it secret.` },
    { id: 'follow', label: 'Find out how it gets out', hint: "It takes a season, and helpers that your council doesn't know.",
      effects: [{ gold: -25 }], hidden: [{ clue: 'talk_c', if: is('chancellor') }, { clue: 'talk_m', if: is('marshal') }, { clue: 'talk_w', if: is('whisperer') }, { later: 'how_it_got_out', in: 1 }],
      outcome: `You don't use anybody you have ever used before. You ask a clerk, a stable boy and your sister's old nurse to keep their eyes open. None of them asks you why. They look as if they had been waiting for you to ask.` },
    { id: 'quiet', label: 'Tell all three of them less', hint: 'No more secrets at dinner. They will notice.',
      effects: [{ loyalty: -3, seat: 'all' }], hidden: [{ flag: 'said_less' }, { clue: 'talk_c', if: is('chancellor') }, { clue: 'talk_m', if: is('marshal') }, { clue: 'talk_w', if: is('whisperer') }],
      outcome: `At dinner you talk about the rain. After a month you have talked about the rain every single evening, with three people who loved your father. Two of them are hurt. The third is only pretending to be, and you can't tell which one it is.` },
  ],
});
// what the ruler can do once there is a name: say it, or use it
const NOW = {
  id: 'now', label: (S, c) => `Confront ${FIRST[c.seat] || FIRST[T(S)]} tonight`, hint: 'In the council room, with all the others listening.',
  effects: [], hidden: [{ later: 'accuse', in: 0 }],
  outcome: (S, c) => `You send your page to fetch ${FIRST[c.seat] || FIRST[T(S)]}. Then you lose your nerve, and send a second page after him, to say that there is no hurry. Then you call the second one back.`,
};
const WAIT = {
  id: 'wait', label: 'Say nothing, and use it', hint: S => by(S, {
    chancellor: 'Let the bank hear false numbers until the Feast. You must smile at Osric.',
    marshal: 'Change that gate in secret, before the Feast. You must keep smiling at Brannoch.',
    whisperer: 'Let Sarn hear false secrets until the Feast. You must keep smiling at Ilse.',
  }),
  effects: [{ honor: -2 }], hidden: [{ flag: 'fed_lies' }],
  outcome: S => by(S, {
    chancellor: `You leave papers lying about with false numbers on them. By the end of the summer the Merrow Bank believes that you have sent half of your guards to the coast. Osric tidies the papers away for you, as he always does. He never says a word about them.`,
    marshal: `One night, when Brannoch is out with the soldiers, you have the back gate taken down and hung the other way round. Now you have to lift it on the right. You oil it yourself. In the morning he asks you what you have done to your hand.`,
    whisperer: `From now on you tell your dog a lot of things at night, loudly and clearly. You tell him which door you are going to sit beside at the Feast. It's the wrong door. The dog is a good listener. So is the wall.`,
  }),
};
const TWO_FACES = 'You smile at somebody every day, and you lie to them.', BELIEVED = 'The lie is going round at other courts now, and some of your lords believe it.';
decision({
  id: 'one_comes_back', kind: 'chain', title: 'One of your lies has come back', scene: 'council', speaker: 'none', order: 2, urgent: true, cause: false,
  when: S => open(S),
  text: S => by(S, {
    chancellor: `Lady Ysolde of Merrow, who owns the bank, has written you a letter on beautiful paper. She was so sorry to hear that your father had wanted to sell the crown. She would have made him a fair offer. She still would.\nYour father never wanted to sell the crown. It was a lie. You told it to one person only, and you made him promise to keep it secret: Osric, your chancellor, who taught you to count.`,
    marshal: `Queen Seraphine of Dravane has sent you four lines. She hears that your father had another child. When she came to the throne there was another child as well, she writes. If you need a gravedigger who asks no questions, she can recommend hers.\nYour father never had another child. It was a lie. You told it to one person only, and you made him promise to keep it secret: Sir Brannoch, your marshal, who taught you to ride.`,
    whisperer: `The Luminary of Sarn has given a sermon, and all the pilgrims are talking about it. It was about a lonely old king who had promised his dying wife that he would never marry again, and then wanted to break his promise. The whole temple cried.\nYour father never wanted to marry again. It was a lie. You told it to one person only, and you made her promise to keep it secret: Ilse, your spy.`,
  }),
  options: [
    Object.assign({}, NOW, { effects: [{ lords: -3, done: true, why: BELIEVED }], hidden: [{ clue: 'back_c', if: is('chancellor') }, { clue: 'back_m', if: is('marshal') }, { clue: 'back_w', if: is('whisperer') }].concat(NOW.hidden) }),
    Object.assign({}, WAIT, { effects: [{ lords: -3, done: true, why: BELIEVED }, { honor: -2, why: TWO_FACES }], hidden: [{ clue: 'back_c', if: is('chancellor') }, { clue: 'back_m', if: is('marshal') }, { clue: 'back_w', if: is('whisperer') }].concat(WAIT.hidden) }),
  ],
});
decision({
  id: 'how_it_got_out', kind: 'chain', title: 'How your secrets get out', scene: 'council', speaker: 'none', order: 2, urgent: true, cause: false,
  when: S => open(S),
  text: S => by(S, {
    chancellor: `Mara Quill, a clerk in your treasury, has found something in the books. "You have been paying the bank too little, {grace}," she says. "Every month, since the spring your father died. The bank knows it, and has never complained. And somebody has hidden it from you, very neatly."\nA bank doesn't give presents. So somebody must be paying for it with something else. Only one man writes in those books: Osric, your chancellor.`,
    marshal: `A letter for Sir Brannoch, your marshal, was brought to you by mistake. It's from his daughter Wenna. Queen Seraphine has kept her as a hostage since she was eight. "I have learned to ride the tall grey horse," Wenna writes. "And they say that I can go home after the Feast."\nYour father asked the Queen for her four times, and the answer was always no. You have never asked. So who has promised the Queen something, and what?`,
    whisperer: `Your dog has found it. He scratches at the wooden wall beside your bed until part of it swings open. Behind it is a space just big enough for one person, with a stool, half a candle and some biscuit crumbs.\nThe candle smells of honey. They only make them like that in the temples of Sarn. Somebody sits in there at night and listens to you. Only one person here knows all the secret doors: Ilse, your spy.`,
  }),
  options: [
    Object.assign({}, NOW, { hidden: [{ clue: 'how_c', if: is('chancellor') }, { clue: 'how_m', if: is('marshal') }, { clue: 'how_w', if: is('whisperer') }].concat(NOW.hidden) }),
    Object.assign({}, WAIT, { effects: [{ honor: -2, why: TWO_FACES }], hidden: [{ clue: 'how_c', if: is('chancellor') }, { clue: 'how_m', if: is('marshal') }, { clue: 'how_w', if: is('whisperer') }].concat(WAIT.hidden) }),
  ],
});

// ------------------------------------------------------------------- the player's own inquiries (raised the season after "investigate")
// Ilse, if she is the one, brings back lies, and each lie leans on a witness who cannot be asked.
const caseOf = (S, c) => {
  const s = c.seat;
  if (!sits(S, s, ID[s])) return s + '_new';                        // somebody who took the chair later, and was somewhere else that night
  if (s === 'warden') return 'warden';
  if (is(s)(S)) return s + '_bad';
  if (s !== 'whisperer' && is('whisperer')(S) && sits(S, 'whisperer', 'ilse')) return s + '_lie';
  if (s === 'marshal' && flag(S, 'wenna') === 'home') return 'marshal_home';
  return s + '_good';
};
// after: what is said instead of `again` once they have been asked, or somebody has been sent. A text may be a function of the reign.
const INQ = {
  chancellor_bad: {
    text: `You asked {whisperer} to find out more about Osric, your chancellor. Every week he sends a letter to an old friend at Heron's Quay, the harbour of House Merrow. They are playing chess by letter. {whisperer} has copied all the moves, and one wet evening you play the game through on your father's board. On the ninth move Osric's bishop goes where no bishop can go.\nOsric doesn't make mistakes. So are these letters really about chess?`,
    again: `There is nothing new about Osric. He still sends a letter to Heron's Quay every week, and his bishop still goes wherever it likes. You could ask him about it. Or you could send somebody to that address, to see who he is playing against.`,
    after: `There is nothing new about Osric. He still sends a letter to Heron's Quay every week.`,
    ask: `"The bishop?" says Osric. "Oh dear. I'm getting old, {grace}. I mix things up." He laughs, and puts the pieces away for you. In thirty years he has never mixed up anything. There is no chess at all in his next letter to the harbour.`,
    go: `The address is an office of the Merrow Bank. The clerk there has a chessboard on his desk, and he shows it to your man quite proudly. No, he can't play, he says. He has never learned. The board came with the job.`,
  },
  chancellor_good: {
    text: `You asked {whisperer} to find out more about Osric, your chancellor. Every week he sends a letter to an old friend at Heron's Quay, the harbour of House Merrow. They are playing chess by letter. You play the game through on your father's board. Osric has been losing since the spring. On the ninth move he could have taken his friend's queen. Beside it he has written: "I hadn't the heart." He is losing on purpose.`,
    again: `There is nothing new about Osric. He has lost another game since you last looked. By now that must be hard work.`,
    ask: `He goes pink. "His wife had just died," says Osric. "And he is always so pleased with himself when he wins." He asks if you would like to play with him one evening. You find out that he is extremely good.`,
    go: `The friend is real. He is eighty-one, and his chessboard stands by the window, where he can see it from his bed. "Tell Osric that I know about the queen," he says. "I've known since the spring. I hadn't the heart to tell him."`,
  },
  chancellor_lie: {
    text: `You asked Ilse, your spy, to find out more about Osric, your chancellor. She has found somebody who saw him. "Dorcas, a maid from the laundry," says Ilse. "She met Osric on the stairs that night, with something white in his hand. She was afraid to tell anybody." You would like to meet her. "She has gone home to her mother, in Reedwick," says Ilse. "I thought that it was kinder. But I've written it all down, with the date."`,
    again: `Ilse has looked again, as you asked. There is nothing new about Osric, only what the maid saw. "I could send for her," says Ilse. "But her mother is so ill, and Reedwick is a long way." You could also send to Reedwick yourself.`,
    after: `Ilse has looked again, as you asked. There is nothing new about Osric, only what the maid saw.`,
    ask: `"Dorcas?" says Osric. "From the laundry? I pay the laundry, {grace}, and I have never paid a Dorcas." He takes down the book and shows you every name in it. He is puzzled, but he isn't afraid. There is no maid called Dorcas in this castle.`,
    go: `There is a Dorcas in Reedwick. She is buried there. She has been dead for four years, and somebody has just put fresh flowers on her grave, as if they had known that you would send a man to look. So nobody saw Osric on the stairs.`,
  },
  marshal_bad: {
    text: `You asked {whisperer} to find out more about Sir Brannoch, your marshal. His daughter Wenna has been a hostage at Queen Seraphine's castle since she was eight. He writes to her three times a month, and every time he gets an answer, closed with the Queen's own seal.\nThe ruler of Hollin has a son up there, too. In two years he hasn't had a single letter from the boy. So why does Brannoch get so many?`,
    again: `There is nothing new about Sir Brannoch. Another letter has come from the Queen's castle. He read it in the yard, standing up, and then he read it again.`,
    ask: `"She likes writing letters," says Brannoch, and that's all he says. That evening he drills the new soldiers until it's too dark to see them.`,
    go: `Your man has asked around at the Queen's castle. No hostage may write home, he says, unless the Queen wants something from the father. She reads every letter herself, and now and then she corrects the spelling. So the Queen wants something from Brannoch.`,
  },
  marshal_good: {
    text: `You asked {whisperer} to find out more about Sir Brannoch, your marshal. His daughter Wenna has been a hostage at Queen Seraphine's castle since she was eight. He writes to her three times a month, and she has never answered. Every time a messenger comes back from there, Brannoch goes down to the gate himself and asks for a letter. There isn't one. He says that it doesn't matter, and gives the boy a penny.`,
    again: `There is nothing new about Sir Brannoch. He has been down at the gate again. The boy shakes his head now before Brannoch can ask. He still gets his penny.`,
    ask: S => (flag(S, 'wenna') === 'seen' ? `"I've seen her now, {grace}," says Brannoch. He looks down at his coat. "She says that I've got fat." You have never seen him so pleased about anything.`
      : `"She'll be busy," says Brannoch. "They keep them busy there." ` + (chose(S, 'three_days') ? `You ask him how it was, when he stood at the Queen's gate. He thinks about it for a long time. "It's a very well kept gate," he says.`
        : `You have never asked him about her before. He holds out his hand, to show you how tall she was when they took her. She must be almost grown up by now.`)),
    go: `Your man has asked about it at the Queen's castle. All of Brannoch's letters are there, in a box in the steward's office, tied up in bundles. Nobody has ever given them to Wenna. They have told her that her father doesn't write.`,
  },
  // she has come home (three_days)
  marshal_home: {
    text: `You asked {whisperer} to find out more about Sir Brannoch, your marshal. It didn't take long. His daughter Wenna is home again. She sits in the yard with an apple, and tells a groom what is wrong with his horse. On the night your father was killed Brannoch was writing a letter to her. It has the date on it. She keeps all of his letters in a box, in the right order.`,
    again: `There is nothing new about Sir Brannoch, except that he has bought a hat. It's a small one, with a ribbon. He asked the woman in the shop if young ladies wore that sort of thing.`,
    ask: `"That night?" says Brannoch. "I was writing to Wenna. I'd got as far as the weather." He goes red. "She says that they're all about the weather."`,
    go: `Your man is allowed to look into the box. There are more than four hundred letters in it. In the one from that night, Brannoch writes that it's freezing outside, and that he hopes she has a coat.`,
  },
  marshal_lie: {
    text: `You asked Ilse, your spy, to find out more about Sir Brannoch, your marshal. She has found somebody who saw him. "Perrin, a stable boy," says Ilse. "An hour before midnight he put the saddle on Brannoch's horse, and watched him ride off toward Queen Seraphine's castle." You would like to speak to this Perrin. "A horse kicked him, poor boy," says Ilse. "He's dead. But I've written it all down, and he signed it with a cross."`,
    again: `Ilse has looked again, as you asked. There is nothing new about Sir Brannoch. But she has found Perrin's name in the stable book, to put your mind at rest. There it is, in old ink: "Perrin." Beside it somebody has written: "Oats, two buckets."`,
    ask: `"Perrin?" says Brannoch. He thinks about it properly. "I've known everybody who worked in that stable for thirty years, {grace}. There was a Perrin." He thinks again. "He was a horse."`,
    go: `Your man has asked in the stable, in the village, and at the shrine where they write down the names of the dead. Nobody was killed by a horse this year. "We'd remember that," they told him. "Nothing ever happens here." So nobody saw Brannoch ride away.`,
  },
  whisperer_bad: {
    text: `You can't very well ask Ilse to spy on Ilse. So you ask the girl who brings your soup. A week later she has found something. "She pays for a house in Tallow Row, {grace}, where the poor people live," says the girl. "I looked in at the window. Nobody lives there. There's just a table and two chairs." She thinks about it. "But there isn't any dust." So who does Ilse meet there?`,
    again: `There is nothing new about Ilse. The girl who brings your soup has been past the house in Tallow Row twice. "Still nobody there," she says. "Still no dust." She thinks about it. "Somebody has brought a cushion."`,
    ask: `"I have a great many houses," says Ilse. "Every spy needs them." She writes you a list of them, with the rents. It's a very good list. The house in Tallow Row isn't on it.`,
    go: `The soup girl watches the house for a month, with a tray in her hands, so that nobody wonders about her. One night a man comes and stays for an hour. When he takes off his hat, his head is shaved, like a priest's from Sarn.`,
  },
  whisperer_good: {
    text: `You can't very well ask Ilse to spy on Ilse. So you ask the girl who brings your soup. A week later she has found something. "She pays for a house in Tallow Row, {grace}, where the poor people live," says the girl. "There's an old man in it. He's her father. He thinks that she sells ribbon." She waits, to see if she has got somebody into trouble. "Ilse always brings him some," she says.`,
    again: `There is nothing new about Ilse. "Her father's had a cold," says the girl who brings your soup. "So she took him some soup." She looks at you, to see if that was stealing. "It was yours," she says.`,
    ask: `You have never seen Ilse blush before. "He worries about me," she says. She shuts the door before she tells you the rest. "If he ever asks you, {grace}, the ribbon trade is going very well."`,
    go: `The soup girl goes to see him, with a bowl of soup. The old man shows her his ribbons. He has kept every one that his daughter ever brought him. "She was always such an honest little girl," he says. So that is where Ilse goes in the evenings.`,
  },
  warden: {
    text: `You asked {whisperer} to find out more about Mother Thessaly, who looks after the magic fire. It took a whole evening, and {whisperer} looks tired. "She told me about the fire," says {whisperer}. "Then she told me about the fire again. On the night your father was killed she had a cough. She drank hot wine, and was asleep by nine. Three people couldn't sleep because of the snoring. I've spoken to all three."`,
    again: `{whisperer} has spent another evening with Mother Thessaly, and took a cushion along this time. "She told me about the fire," says {whisperer}. "Twice." There is nothing new, except that she has sent you a pie.`,
    ask: `"Me?" says Thessaly, delighted. "Well done, child. I'd have started with me, too." Then she gives you a list of everybody else you ought to ask. The dog is on it.`,
    go: `Your man has looked for two weeks, and there is nothing to find. He comes back a little fatter than he went. Everybody he talked to about Thessaly gave him something to eat.`,
  },
  // those who took a chair later
  chancellor_new: {
    text: `You asked {whisperer} to find out more about Mara Quill, your new chancellor. On the night your father was killed she was alone in the treasury, laughing. Two people heard her through the wall, and one of them went in to see if she was ill. "She had found a bridge in the old books," says {whisperer}. "Your grandfather paid for it three times. There is no bridge." So it can't have been Mara.`,
    again: `There is nothing new about Mara. But she has found another bill. It's for the party when they opened the bridge, with music. {whisperer} had to wait until she could speak again.`,
    ask: `"That night? I was on the bridge," says Mara. Then she hears what she has said, and has to sit down. Nobody gets any work out of her for the rest of the day.`,
    go: `Your man has found the place. There is no bridge, only an old woman who carries people through the river on her back, for a farthing. She remembers the men who came to build it. "They had a very nice lunch," she says.`,
  },
  marshal_new: {
    text: `You asked {whisperer} to find out more about Red Corwin, your new marshal. On the night your father was killed he was in an inn, two days' ride from here, losing at dice. "He can prove it," says {whisperer}. "He had it put in writing." It's a proper contract, with the date, two witnesses, and a rule for what happens if somebody turns the table over. So it can't have been Corwin.`,
    again: `There is nothing new about Red Corwin. When {whisperer} came to go through his papers, they were lying ready on the table, with a chair and a candle beside them.`,
    ask: `"Good," says Corwin. "I'd have checked me before I gave me an army." He takes out the contract that you have with him, finds the line, and shows you that you were allowed to.`,
    go: `The inn is there, and so is the table. One of its legs is new. "Did he send you?" the innkeeper asks your man, rather carefully. "The one who turned it over?"`,
  },
  whisperer_new: {
    text: `You can't very well ask Tansy to spy on Tansy. So you go down and ask Cook. "That night?" says Cook. "She was in here until the morning, with her arm in a bucket of cold water. She'd burned herself on a pan. She let go of the pan, but she never spilled a drop of the soup." Cook thinks that this is all you need to know, and goes back to the stove.`,
    again: `There is nothing new about Tansy. "You've asked me that before," says Cook. "Tansy said that you would be back." There is a plate ready for you under a cloth, so that you haven't come down for nothing.`,
    ask: `"I'd have wondered about you if you hadn't," says Tansy. She tells you what you said to Cook, and what Cook said to you, and what you were wearing.`,
    go: `Your man has watched Tansy for a whole day. In the evening he comes to you with a red face. "She brought me a bowl of soup at noon, {grace}," he says. "And she asked if I wouldn't see better from the other window."`,
  },
  warden_new: {
    text: `You asked {whisperer} to find out more about Brother Ansel, who looks after the fire now. "On the night your father was killed he sat in the library and read," says {whisperer}. "He can prove it. He writes down everything that he does, and when. He wrote down that your father was dead, and that he cried, and for how long." {whisperer} shows you the line: "Eleven minutes." So it can't have been Ansel.`,
    again: `There is nothing new about Brother Ansel. But he has sent you a second page, which he had forgotten. It only says what he had for supper that night. He thought that you should have everything.`,
    ask: `"Oh, yes, you should," says Ansel. "I wondered about me, too." He has made a list of all the other places where he could have been that night. He has crossed them all out again, one by one, and written the reason beside each.`,
    go: `Your man is allowed to see the page. In one place the ink has run. The next line was written an hour later. It's about drains.`,
  },
};
// a third look: what is left to do about it, and not what has been said
const still = (S, c, k, gone) => (k === 'warden' ? `{whisperer} asks you, very politely, not to be sent to Mother Thessaly again.`
  : k === 'whisperer_new' ? (gone ? `"There's nothing else to find out, {grace}," says Cook. "You'd have to ask her yourself."` : `"Somebody ought to follow her about for a day," says Cook. "I can't. I've got a stove."`)
  : c.seat === 'whisperer' ? (gone ? `"There's nothing else to find out, {grace}," says the girl who brings your soup. "You'd have to ask her yourself."` : `"Somebody ought to go there and watch the house," says the girl who brings your soup. "I can't just stand there. I've got the soup."`)
  : gone ? `There is nothing new about {${c.seat}}. {whisperer} has looked at everything there is to look at. All you can still do is ask, face to face.` : `There is nothing new about {${c.seat}}. {whisperer} can't find out any more from here. You would have to send somebody to look.`);
const CLUE = { chancellor_bad: 'inq_c_bad', chancellor_good: 'inq_c_good', chancellor_lie: 'inq_c_lie', marshal_bad: 'inq_m_bad', marshal_good: 'inq_m_good', marshal_lie: 'inq_m_lie', whisperer_bad: 'inq_w_bad', whisperer_good: 'inq_w_good' };
const note = Object.keys(CLUE).map(k => ({ clue: CLUE[k], if: (S, c) => caseOf(S, c) === k }));
const more = (sfx, ks) => ks.map(k => ({ clue: CLUE[k] + sfx, if: (S, c) => caseOf(S, c) === k }));
// How often it has been told, and whether they have been asked and somebody has been sent. The lines in the ledger count as well: a reign that
// was begun before this was counted has nothing else.
const line = (S, id) => (S.clues || []).some(x => x.id === id);
const lookedAt = (S, c) => { const k = caseOf(S, c), l = CLUE[k]; return { k, n: Math.max(Number(flag(S, 'inq_' + k)) || 0, l && line(S, l) ? 1 : 0), asked: !!flag(S, 'inq_' + k + '_asked') || (!!l && line(S, l + '_ask')), gone: !!flag(S, 'inq_' + k + '_gone') || (!!l && line(S, l + '_go')) }; };
const mark = sfx => Object.keys(INQ).map(k => Object.assign(sfx ? { flag: 'inq_' + k + sfx } : { inc: 'inq_' + k }, { if: (S, c) => caseOf(S, c) === k }));
const LOOKS = 3;                                        // and then there is nothing left to say about them
const nothing = (S, c) => { const L = lookedAt(S, c); return L.n > 0 || !CLUE[L.k]; };                  // no line of the ledger comes of it
const told = (S, c, k) => { const x = INQ[caseOf(S, c)][k]; return typeof x === 'function' ? x(S) : x; };
const short = (S, seat) => (PERSON[who(S, seat)] || {}).short || '';
on('inquiry', (S, b) => { const L = lookedAt(S, b); b.n = L.n; b.done = L.n >= LOOKS || (L.asked && L.gone); });
decision({
  id: 'inquiry', kind: 'chain', title: (S, c) => (lookedAt(S, c).n ? 'Nothing new' : 'What you found out') + (short(S, c.seat) ? ' about ' + short(S, c.seat) : ''), scene: 'council', speaker: 'none', fired: 'engine', order: 9,
  when: S => open(S),
  text: (S, c) => { const L = lookedAt(S, c), I = INQ[L.k]; return !L.n ? I.text : L.n === 1 ? ((L.asked || L.gone) && I.after) || I.again : still(S, c, L.k, L.gone); },
  options: [
    { id: 'note', label: (S, c) => (nothing(S, c) ? 'Leave it there' : 'Write it down'), hint: (S, c) => (nothing(S, c) ? 'There is nothing to write down.' : 'It goes into your ledger, with all the other clues.'), effects: [], hidden: note.concat(mark()),
      outcome: (S, c) => (nothing(S, c) ? `You leave it there. Somebody in this castle has to be the first to leave something alone.` : `You write it into the ledger, under the others. Then you read all of them again, from the top. By now you know them nearly by heart.`) },
    { id: 'ask', label: (S, c) => `Ask ${pr(S, c.seat)[1]} about it`, hint: (S, c) => `Then ${pr(S, c.seat)[0]} will know that you have been spying on ${pr(S, c.seat)[1]}.`,
      req: (S, c) => (lookedAt(S, c).asked ? `You have already asked ${pr(S, c.seat)[1]}.` : null),
      effects: [{ loyalty: -5, seat: 'ctx' }], hidden: note.concat(mark(), mark('_asked'), more('_ask', ['chancellor_lie', 'marshal_lie'])),
      outcome: (S, c) => told(S, c, 'ask') },
    { id: 'go', label: 'Send somebody to look', hint: 'Somebody who works for you, and for nobody else.',
      req: (S, c) => (lookedAt(S, c).gone ? 'Somebody has already been there.' : null),
      effects: [{ gold: -20 }], hidden: note.concat(mark(), mark('_gone'), more('_go', Object.keys(CLUE))),
      outcome: (S, c) => told(S, c, 'go') },
  ],
});

// ------------------------------------------------------------------- the accusation (ctx.seat: the one accused)
const founder = (S, c) => sits(S, c.seat, ID[c.seat]);                  // somebody who took the chair later cannot answer as the first one would
decision({
  id: 'accuse', kind: 'chain', title: 'You are about to say a name', scene: 'council', speaker: 'none', urgent: true, fired: 'engine', order: 0,
  text: (S, c) => (chose(S, 'accuse')
    ? `You have sent the servants out again, and shut the door. This time nobody at the table looks surprised. They all know that you are still looking for the one who killed your father. `
    : `You have sent the servants out and shut the door. Your council sits at the table, and one of them killed your father. You had prepared a long speech. `) + `But you have already turned around, and you are looking at {${c.seat}}.` +
    (founder(S, c) ? {
      chancellor: ` He takes off his spectacles to clean them, and doesn't put them on again.`,
      marshal: ` He has stood up. He always stands up when you look at him.`,
      whisperer: ` She has stopped humming.`,
      warden: ` She smiles at you, and moves her chair, to make room for you by the fire.`,
    }[c.seat] : ``) + `\nOnce you have said it, you can't take it back.`,
  options: [
    { id: 'say', label: (S, c) => `Accuse ${pr(S, c.seat)[1]} in front of everyone`, hint: 'If you are wrong, the real killer will know that they are safe.',
      effects: [], hidden: [{ flag: 'accused_right', if: right }, { do: 'expose', if: right }, { later: 'one_question', in: 0, if: right }, { later: 'taken_wrong', in: 0, if: wrong }],
      outcome: (S, c) => `"You killed my father," you say. It's only four words. Then it's so quiet that you can hear the clock in the next room.` + (c.seat === 'warden' ? ` Somebody puts down a cup.` : ` "Oh, no," says {warden}, as if somebody had dropped a plate.`) },
    { id: 'alone', label: (S, c) => `Talk to ${pr(S, c.seat)[1]} alone first`, more: false, hint: (S, c) => `If it was ${pr(S, c.seat)[1]}, you have warned ${pr(S, c.seat)[1]}.`,
      effects: [{ loyalty: -8, seat: 'ctx' }],
      hidden: [{ flag: 'traitor_warned', if: right }, { later: 'warm_milk', in: 1, if: right }, { clue: 'clear_c', if: (S, c) => wrong(S, c) && c.seat === 'chancellor' }, { clue: 'clear_m', if: (S, c) => wrong(S, c) && c.seat === 'marshal' }, { clue: 'clear_w', if: (S, c) => wrong(S, c) && c.seat === 'whisperer' }],
      outcome: (S, c) => (!founder(S, c) ? `"That night?" says {${c.seat}}. "{grace}, I didn't have this chair then. I had never even spoken to him." It's true, and you knew it. For a while you both look at the floor.`
        : right(S, c) ? {
          chancellor: `Osric listens with his head on one side. "I see," he says. "And have you told anybody else?" It's a perfectly friendly question. You lie awake all night and think about it.`,
          marshal: `Brannoch stands there and listens until you have finished. "You'd want to be sure, before you said that to a man," he says. "I'd be very sure." Then he asks if he may go. He has to see to the gate.`,
          whisperer: `Ilse thinks about it. "In your place I'd have said the same," she says. "I'd have said it sooner." On her way out she puts your collar straight, and you let her.`,
        } : {
          chancellor: `Osric doesn't answer. He empties his pockets onto your table: a pencil, some string, a piece of cheese, and a child's tooth, wrapped in paper. "That's yours," he says. "I was keeping it safe. I don't know what else I can show you."`,
          marshal: `Brannoch takes off his sword and lays it on your table. "I was asleep in the next room," he says. "I heard nothing. I think about it every night. If that's what you mean, then yes. It was my fault."`,
          whisperer: `"No," says Ilse. She sits down on the floor, with her back against the wall. "But I ought to have known. That's what I'm for, {grace}. I know what everybody had for supper. And I didn't know that."`,
          warden: `"I was asleep, child," says Thessaly. "I had that cough." Then she sees that you aren't smiling. "Oh, my dear," she says. "Is it as bad as that?"`,
        })[c.seat] || `You say it as carefully as you can. For a while you both look at the floor.` },
    { id: 'no', label: 'Say nothing after all', hint: 'But then why did you call them all together?',
      effects: [{ loyalty: -3, seat: 'all' }], hidden: [],
      outcome: `"I wanted to ask you about the roof," you say. They tell you about the roof. It takes twenty minutes. It's the best report on a roof that you have ever heard. Nobody in the room believes that you wanted to know it.` },
  ],
});
const PROOF = 'You had no proof, and everybody at the table knows it.';
decision({
  id: 'taken_wrong', kind: 'chain', title: 'The guards have come in', scene: 'council', speaker: 'none', urgent: true, order: 0,
  text: (S, c) => `You have accused {${c.seat}} of killing your father. ` + ((founder(S, c) && {
    chancellor: `You wait for him to say something. He looks at you as he did when you were six and had got a sum wrong, and he didn't like to tell you. "Oh, my dear," he says. Two guards have come in. They have known him all their lives, and one of them is holding his coat for him.`,
    marshal: `He stands up, takes off his sword, and looks for somewhere to put it. "I'd have given you that if you'd asked," he says. You had expected him to be angry, and he isn't. He goes and stands between the two guards by himself.`,
    whisperer: `"No," she says, as if you had got a date wrong. Then she sees that it makes no difference what she says. She stands up. "When I'm gone, have somebody taste your soup, {grace}," she says. "I usually do it." The guards have come in to take her.`,
    warden: `She laughs. Then she looks around the table, and sees that nobody else is laughing. "When you were small and ill," she says, "who do you think sat beside your bed?" The guards have come in. They don't know where to look.`,
  }[c.seat]) || `"I didn't even have this chair then, {grace}," says {${c.seat}}. Nobody else at the table says a word. The guards have come in. They don't know where to look.`) + `\nEverybody is waiting for you. What happens to ${pr(S, c.seat)[1]} now?`,
  options: [
    { id: 'cell', label: (S, c) => `Put ${pr(S, c.seat)[1]} in a cell`, hint: (S, c) => `You aren't quite sure. In a cell ${pr(S, c.seat)[0]} will stay alive.`,
      effects: [{ lords: -5, why: PROOF }, { honor: -4, why: PROOF }, { do: 'seat_falls', seat: 'ctx', fate: 'jailed' }],
      hidden: [{ flag: 'wronged_c', v: 'cell', if: (S, c) => c.seat === 'chancellor' }, { flag: 'wronged_m', v: 'cell', if: (S, c) => c.seat === 'marshal' }, { flag: 'wronged_w', v: 'cell', if: (S, c) => c.seat === 'whisperer' }, { flag: 'wronged_t', v: 'cell', if: (S, c) => c.seat === 'warden' }],
      outcome: (S, c) => (founder(S, c) && {
        chancellor: `He asks if he may have his account books, and you have them sent down to him. At the end of the week they come up again. All the sums are finished, and there is a note about the price of oats.`,
        marshal: `The jailer says that he is no trouble at all. He has mended the door of his own cell. It used to stick.`,
        whisperer: `She doesn't ask for anything. After a week the jailer comes up to you, with his hat in his hands. "Did you know that my wife is ill, {grace}?" he says. "I didn't know it. Ilse told me."`,
      }[c.seat]) || `The jailer has given up his own chair for this prisoner. After a week there is a cushion on it.` },
    { id: 'road', label: (S, c) => `Send ${pr(S, c.seat)[1]} away tonight`, hint: 'Out of the country, for good, with what one person can carry.',
      effects: [{ lords: -4, why: PROOF }, { honor: -5, why: PROOF }, { commons: -3, why: 'People in the town have known your council all their lives.' }, { do: 'seat_falls', seat: 'ctx', fate: 'exiled' }],
      hidden: [{ flag: 'wronged_c', v: 'road', if: (S, c) => c.seat === 'chancellor' }, { flag: 'wronged_m', v: 'road', if: (S, c) => c.seat === 'marshal' }, { flag: 'wronged_w', v: 'road', if: (S, c) => c.seat === 'whisperer' }, { flag: 'wronged_t', v: 'road', if: (S, c) => c.seat === 'warden' }],
      outcome: (S, c) => (founder(S, c) && {
        chancellor: `He leaves his keys on the table, with a label on every one. He is sixty-three, and it's a long walk to anywhere. In the morning somebody notices that he has gone in his slippers.`,
        marshal: `He won't be seen using the back gate, so he leaves by the front, on his own horse. It's the middle of the night. All along the wall your soldiers are standing with torches to see him off. Nobody has ordered them to.`,
        whisperer: `Before anybody thinks of watching her leave, she has left. There is a sheet of paper on your pillow, with the names of all the people in this castle that you can trust. It's quite a short list. It's in alphabetical order.`,
      }[c.seat]) || `Most of the kitchen is waiting at the gate, with a warm shawl and a hot stone for cold feet. Nobody looks up at your window.` },
    { id: 'block', label: (S, c) => `Have ${pr(S, c.seat)[1]} beheaded`, hint: 'This is the one that you can never put right.',
      effects: [{ dread: 8, why: 'Now everybody knows that nobody is safe from you.' }, { honor: -8, why: PROOF }, { commons: -7, why: 'People in the town have known your council all their lives.' }, { do: 'seat_falls', seat: 'ctx', fate: 'dead' }],
      hidden: [{ flag: 'wronged_c', v: 'block', if: (S, c) => c.seat === 'chancellor' }, { flag: 'wronged_m', v: 'block', if: (S, c) => c.seat === 'marshal' }, { flag: 'wronged_w', v: 'block', if: (S, c) => c.seat === 'whisperer' }, { flag: 'wronged_t', v: 'block', if: (S, c) => c.seat === 'warden' }],
      outcome: (S, c) => (founder(S, c) && {
        chancellor: `He gives the headsman a tip, because that is the custom. He has counted it out beforehand, and put it in an envelope with the man's name on it. The name is spelled correctly. Nobody has ever done that before.`,
        marshal: `He asks if it could be done in the yard, where he trains the new soldiers. He would like them to see that it's nothing to be frightened of.`,
        whisperer: `She asks if they could ring the bells for her, as if it were a wedding. "Somebody in Tallow Row will be listening," she says. "I would like him to think that it's a wedding."`,
      }[c.seat]) || `Half the town comes. They all stand with their backs to you.` },
    { id: 'sit', label: (S, c) => `Let ${pr(S, c.seat)[1]} sit down again`, hint: 'You have said it in front of everybody. Now you take it back.',
      effects: [{ lords: -7, why: 'You called somebody a murderer, and took it back in the same hour.' }, { honor: -3, why: 'You called somebody a murderer, and took it back in the same hour.' }, { loyalty: -20, seat: 'ctx' }], hidden: [],
      outcome: (S, c) => `The guards go out again, and {${c.seat}} sits down. Somebody begins to read out the notes from the last meeting, and everybody listens very hard. Nobody ever speaks of it again. But it's there, at every dinner.` },
  ],
});
// warned, and still at your table: the season after, each of them looks after you
decision({
  id: 'warm_milk', kind: 'chain', title: S => by(S, { chancellor: 'Osric brings you hot milk', marshal: 'Somebody is lying outside your door', whisperer: 'A note on your pillow' }), scene: 'window', speaker: S => T(S), order: 1, urgent: true, cause: false,
  when: S => open(S) && S.t <= 9 && sits(S, T(S), ID[T(S)]),
  setup: S => ({ seat: T(S) }),
  text: S => by(S, {
    chancellor: `You have told Osric to his face that you think he killed your father. Tonight at ten he knocks on your bedroom door. He is in his dressing gown, with a cup of hot milk. "You haven't been sleeping," he says. "So I thought of this."\nYour father drank hot milk every night at ten, and on the night he died. Osric puts the cup beside your hand. He would like to wait until you have finished it.`,
    marshal: `You have told Sir Brannoch to his face that you think he killed your father. That night you open your bedroom door, and he is lying across it on a camp bed, in his boots. "I'll see to it that nobody gets at you," he says.\nHe has sent your two guards to bed. He is between you and the stairs where your father died. He gets up, slowly, and lifts his lantern. "Can't you sleep?" he says.`,
    whisperer: `You have told Ilse to her face that you think she killed your father. Tonight you locked your bedroom door yourself. But there is a note on your pillow, in her small, neat handwriting: "You talk in your sleep, {grace}. Last night you said my name. I thought that you would like to know."\nThe door is still locked. The key is on the inside. The dog is asleep on the floor, and somebody has given him a biscuit.`,
  }),
  options: [
    { id: 'guard', label: 'Shout for the guards', hint: "You have seen enough. You don't need any more clues.",
      effects: [{ dread: 3, why: 'The whole castle heard you shout, and saw who was led away.' }], hidden: [{ flag: 'accused_right' }, { do: 'expose' }, { later: 'one_question', in: 0 }],
      outcome: S => by(S, {
        chancellor: `"You drink it, then," you say, when the guards are in the room. "I'd rather not, {grace}," says Osric. "I have to get up in the morning." He holds out his hands before anybody has asked him to.`,
        marshal: `A shout is very loud on those stairs. He doesn't reach for his sword. "There," he says, when you can both hear them running. "I've been practising that with them. They're quicker than last week." He hands the first guard his sword, with the handle forward.`,
        whisperer: `They find her inside the wall, an arm's length from your head. She is sitting on a stool, with a candle and some knitting. "I did wonder when you would look," says Ilse. She finishes the row before she gets up.`,
      }) },
    { id: 'night', label: 'Say good night, and stay awake', hint: 'Show nothing, and remember everything.',
      effects: [], hidden: [{ clue: 'warm_c', if: is('chancellor') }, { clue: 'warm_m', if: is('marshal') }, { clue: 'warm_w', if: is('whisperer') }],
      outcome: S => by(S, {
        chancellor: `"I'll drink it in a minute," you say. He waits. You say it again. When he has gone, you pour the milk into the flower box at your window. "Did you sleep well?" he asks in the morning. By the end of the week all the flowers are dead.`,
        marshal: `"I only wanted some air," you say, and shut the door. You lie awake until it's light, and listen to him breathing on the other side. In the morning he has folded all his blankets. He slept very well, he says.`,
        whisperer: `You write "Thank you" under it, and leave it on the pillow. Then you push your bed into the middle of the room, away from the walls, and sit up in it all night. You don't think that you slept. In the morning the note is gone.`,
      }) },
    { id: 'stay', label: S => by(S, { chancellor: 'Ask him to sit down', marshal: 'Ask him to come in', whisperer: 'Ask her to come out' }), hint: 'You were fond of each other, all your life.',
      effects: [{ loyalty: 6, seat: 'ctx' }], hidden: [{ flag: 'sat_up_with' }],
      outcome: S => by(S, {
        chancellor: `You talk about the biscuits that he used to hide for you. He laughs until he has to wipe his eyes. He doesn't say another word about the milk. When he goes, he takes the full cup away with him. You hear it break on the stairs.`,
        marshal: `You talk about your first pony. "You fell off, and you got straight back on," he says. It's still dark when he picks up his bed and carries it down the stairs again. "I expect that you'll be all right now," he says. He doesn't look at you.`,
        whisperer: `"Then come out and have some supper," you say to the wall. The dog lifts his head. A piece of the wall swings open. She eats bread and cheese on the end of your bed, with her shoes off. Neither of you says one word about it.`,
      }) },
  ],
});

// ------------------------------------------------------------------- the Feast of Embers
// the chair at your right hand (feast_seat in story_act1.js), and the doors (feast_door)
const guest = S => flag(S, 'feast_seat');
const GUEST_PR = { dravane: 'her', merrow: 'her', sarn: 'his', hollin: 'his' };
const begun = S => (shutIn(S) ? `The Feast has begun. Even the army outside let the guests pass. In an hour you have to speak. ` : `The Feast has begun. In an hour you have to stand up and speak. `);
decision({
  id: 'feast_table', alone: true, kind: 'story', title: S => ({ dravane: 'Queen Seraphine', merrow: 'Lady Ysolde', sarn: 'The Luminary', hollin: 'Thane Rowan' }[guest(S)] || 'Nobody') + ' sits beside you', scene: 'feast', speaker: S => guest(S) || 'hollin', order: -1, urgent: true, first: true, long: true,
  trigger: S => S.t >= 10 && S.t <= 11 && !!S.traitor && !S.traitor.struck && !!GUEST_PR[guest(S)] && !!status(S, guest(S)) && status(S, guest(S)) !== 'war',
  setup: S => ({ h: guest(S) }),
  text: S => begun(S) + ({
    dravane: `Queen Seraphine of Dravane has the chair beside you. Her dragon is looking in at the window behind her, and there is only room for one of his eyes. "He won't bite," she says. "He likes to see people." She looks along your table. "Merrow is counting your spoons. Sarn is blessing them. Thane Rowan won't take off his coat, because he's afraid of your fires. And which of us are you afraid of?"`,
    merrow: `Lady Ysolde of Merrow, who owns the bank, has the chair beside you. She is small and grey, and has brought her own cup. She is looking at the floor. "The stone is warm," she says. "Is it like that everywhere?" Everywhere, you say. It's the magic fire. You can see her going through your whole castle in her head, room by room. "And do you know what it costs you?" she says.`,
    sarn: `The Luminary, the holy man from Sarn, has the chair beside you. He is seventy-two, and thin, and has a cold. People keep coming up to show him what he has healed: a hand, a knee, a little girl who can talk now, and doesn't stop. He remembers every name. "Your father never asked me for anything," he says to you. "Your mother lay dying, and he never asked. I have often wondered why."`,
    hollin: `Thane Rowan of Hollin, who rules the forest people, has the chair beside you. He has moved it twice, to get farther from the fireplace, and he won't take off his coat. He has brought his own bread. He breaks it, gives you the bigger half, and waits to see if you will eat it. "Your father came up to us every spring," he says. "Did he never tell you what for?"`,
  }[guest(S)] || `The chair beside you is empty. Somebody has put out a plate there all the same.`),
  options: [
    { id: 'father', label: 'Ask about your father', hint: 'You may not get another chance.',
      effects: [{ honor: 2, why: 'You asked about him in front of everybody, and listened.' }], hidden: [{ clue: 'table_m', if: S => guest(S) === 'dravane' }, { clue: 'table_c', if: S => guest(S) === 'merrow' }, { clue: 'table_w', if: S => guest(S) === 'sarn' }, { flag: 'rowan_asked', if: S => guest(S) === 'hollin' }],
      outcome: S => ({
        dravane: `"He wrote to me four times," says the Queen. "It was always the same letter. He wanted me to send Sir Brannoch's daughter home. Wenna. She rides very well." She turns her cup in her hand. "He never offered me anything for her. I thought that was rather sweet."`,
        merrow: `"He came to see me in his last autumn," says Lady Ysolde. "He wanted to know what would happen to his loan if the fire went out. He'd have to pay it all back, I said, on the same day. He had brought me some apples."`,
        sarn: `"In his last autumn he came all the way to Sarn to ask me one question," says the Luminary. "Could it be done with less? I told him no." Less of what, you ask. He looks at you for a long time. "Oh," he says. "He never told you."`,
        hollin: `"He cut wood with us," says Thane Rowan. "Ten days, every spring. He was no good at it. In the evening he sat with us on the benches, where it's crowded, and then he went home. Come up and look at it. I'd sooner show you than tell you."`,
      }[guest(S)] || `Nobody answers.`) },
    { id: 'doors', label: 'Check the doors', hint: 'There are eleven, and somebody is standing at each of them.',
      effects: [{ dread: 2, why: 'People saw you counting the guards.' }], hidden: [{ flag: 'doors_counted' }],
      outcome: S => ({
        marshal: `There is a soldier at every door. The one at the north door has a helmet that is much too big for him. You ask him his name. It's Quince, {grace}, and he is fifteen. After that he stands up so straight that the helmet falls over his eyes.`,
        chancellor: `There is a hired guard at every door, in a nice clean uniform. You ask the one at the north door what his name is. "Which one would you like?" he says. He isn't being rude. He thought that there might be a list.`,
        whisperer: `There is a waiter at every door, and all of them are really Ilse's spies. At the north door stands a girl with a bowl of soup. Is she one, too? You raise your eyebrows at her, and she shakes her head. She really has only brought the soup.`,
        own: `There is somebody at every door that you have known all your life. Cook has the north one, with Jem, the groom. He has tied a clean napkin around his pitchfork, because she told him to look nice. He sees you counting, and waves.`,
      }[flag(S, 'feast_door')] || `Somebody is standing at every one of them, and you don't know a single name.`) },
    { id: 'cup', label: S => `Fill ${GUEST_PR[guest(S)] || 'the'} cup yourself`, hint: "It's your house, and that is what a good host does.",
      effects: [{ rel: 7, house: 'ctx' }], hidden: [{ flag: 'guest_friend' }],
      outcome: S => ({
        dravane: `She watches you pour. "Most people find somebody to taste it first," says the Queen. Then she drinks it all at once, and turns the cup over to show you that it's empty. Behind her the yellow eye closes, very slowly.`,
        merrow: `When the cup is half full she puts her hand over it. "I never take more than I can see the bottom of," says Lady Ysolde. Then she takes her hand away again, and lets you go on.`,
        sarn: `He holds the cup in both hands. They are as thin as paper. "Your mother used to pour like that," says the Luminary. "As if there would always be more. When I heard that she was ill, I wanted to come at once. Your father wrote that I mustn't."`,
        hollin: `Only water for him, he says. You pour it, and he smells it first. Then he picks up his chair and moves it back again, closer to you, and closer to the fire. You can see how hard that is for him.`,
      }[guest(S)] || `Nobody drinks it.`) },
  ],
});
decision({
  id: 'feast_toast', kind: 'story', title: 'Your speech at the Feast', scene: 'feast', speaker: 'none', order: 0, urgent: true, first: true,
  trigger: S => S.t >= 10 && S.t <= 11 && !!S.traitor && !S.traitor.struck,
  text: S => `Two hundred people have come, from all the great houses` + (shutIn(S) && !chose(S, 'feast_table') ? `. The army outside has let them through: nobody fights on the night of the Feast. ` : `, and there are nine kinds of pie. `) + `Your father planned this Feast in the autumn before he died. He was going to stand up tonight, in front of everybody, and tell them a secret. ` +
    (S.traitor && S.traitor.exposed ? `${FIRST[T(S)]} killed him before he could do it.` : flag(S, 'ledger_open') ? `Somebody killed him before he could do it.` : `He didn't live to do it.`) + `\nNow you stand up, with your cup in your hand. The whole hall goes quiet. What do you say?`,
  options: [
    { id: 'father', label: 'Drink to your father', hint: 'Many of them laughed at him. They called him the Cold.',
      effects: [{ honor: 4, why: 'You stood up for him, in front of everybody who had laughed at him.' }, { rel: 5, house: 'hollin' }], hidden: STRIKE(),
      council: { warden: ["The forest people will honour him for it. Most of the others will only be polite.", "They'll stay in their chairs, child. Half of them called him the Cold.", "Nobody stays sitting for a dead man in his own hall."] },
      outcome: `Two hundred chairs scrape over the floor, and they all stand up. Thane Rowan of Hollin turns his cup over and lets the water run out onto the stone. His people do that for their dead. He has never done it for anybody from the south.` },
    { id: 'fire', label: 'Drink to the magic fire', hint: 'It was always the first toast, until your father stopped it.',
      effects: [{ keepers: 5 }, { rel: 5, house: 'sarn' }, { rel: -4, house: 'hollin', why: 'The forest people are afraid of fires like yours.' }], hidden: STRIKE(),
      council: { warden: ["The priests will love you for it. The forest people won't drink to a fire.", "Everybody will drink to that, child. Everybody likes to be warm.", "The forest people put out their own fire, long ago, and they have never wanted it back."] },
      outcome: `Every fire in the hall jumps up as high as a man. People scream, and then they laugh, and drink. Only Thane Rowan of Hollin hasn't lifted his cup. He has laid his hand flat on top of it, and he is looking at the door.` },
    { id: 'say', label: 'Ask what he was hiding', hint: 'Somebody in this room must know.',
      effects: [{ dread: 4, why: 'Some of them have something to hide, and now they are afraid of you.' }, { lords: 3, why: 'They have all wondered for years, and nobody dared to ask.' }], hidden: STRIKE().concat([{ flag: 'asked_the_hall' }]),
      council: { warden: ["Nobody will answer you, child. But watch who looks away.", "Somebody will stand up and tell you, child. It has been long enough.", "The ones who know are more afraid of the answer than of you."] },
      outcome: `It's so quiet that you can hear the candles burn. The Luminary looks at his plate. Thane Rowan looks at the Luminary. Somewhere down the hall somebody puts down a knife, very carefully, as if it might wake a child. Nobody answers you.` },
    { id: 'name', label: 'Say who killed him', hint: 'In front of everybody. You had better be right.',
      req: S => (S.traitor && S.traitor.exposed ? 'They all know who killed him.' : !flag(S, 'ledger_open') ? "You don't know that anybody did." : (S.clues || []).length < 6 || here(S).length < 2 ? "You don't have enough clues yet to name anybody." : null),
      effects: [{ dread: 3, why: 'You have called it murder, and you are going to say whose.' }], hidden: [{ later: 'stand_and_point', in: 0 }],
      outcome: `"My father didn't fall," you say. "Somebody killed him." You can hear the words go through the hall, from table to table. You have never before heard two hundred people stop eating at the same moment.` },
  ],
});
// the three of them at the high table, and your arm coming up
function here(S) { return SEATS3.filter(s => sits(S, s, ID[s])); }
const AT = { chancellor: `Osric has put down his spoon.`, marshal: `Sir Brannoch is looking straight in front of him.`, whisperer: `Ilse is looking at you.` };
// what the real one does while everybody is staring at the wrong one
const MEANWHILE = { chancellor: `So nobody sees Osric nod to the man from the Merrow Bank.`, marshal: `So nobody sees Sir Brannoch get up and leave the hall.`, whisperer: `So nobody sees Ilse lean forward and put out her candle.` };
const SAID = {
  chancellor: {
    yes: `"Oh, dear," says Osric. He folds his napkin. "I had so hoped that we would get as far as the cheese." He isn't looking at you. He is looking down the hall at Mister Sallow, the man from the Merrow Bank, and he nods to him.`,
    no: x => `Osric looks behind him, to see who you mean. There is nobody behind him. "Me?" he says. Two hundred people are staring at Osric. ${x}`,
  },
  marshal: {
    yes: S => `Brannoch stands up, and looks at the window. "Get your people away from the doors," he says. "You have about five minutes. ` + (flag(S, 'fed_lies') ? `I unlocked the back gate at sundown."` : `I opened the back gate at sundown."`) + ` He undoes his collar. "I'm sorry about the dinner," he says.`,
    no: x => `Brannoch stands up, because you have spoken to him. "No, {grace}," he says. His face has gone grey. Two hundred people are staring at Sir Brannoch. ${x}`,
  },
  whisperer: {
    yes: `"Yes," says Ilse. She sounds almost glad that it's over. She leans forward and puts out the candle in front of her with two fingers. Then the next one goes out, all by itself, and the next, all the way down the hall.`,
    no: x => `"If it had been me, you would never have known that it was murder," says Ilse. But her voice is shaking. Two hundred people are staring at Ilse. ${x}`,
  },
};
const POINT = { chancellor: ['Osric', 'Your chancellor. He taught you to count.'], marshal: ['Sir Brannoch', 'Your marshal. He taught you to ride.'], whisperer: ['Ilse', 'Your spy. She brought you soup when you were sick.'] };
const SAT = 'You stood up to name a murderer, and then you sat down again.';
decision({
  id: 'stand_and_point', kind: 'chain', title: 'Name the killer', scene: 'feast', speaker: 'none', order: 0, urgent: true,
  text: S => `Two hundred people are waiting. Now you have to say who killed your father. You look along the high table, where your council sits. ` + here(S).map(s => AT[s]).join(' ') +
    ` They have been at every birthday that you can remember, and one of them did it.\nIf you name the wrong one, the real killer will know that they are safe.`,
  options: SEATS3.map(s => ({
    id: s, label: POINT[s][0], hint: POINT[s][1], req: S => (sits(S, s, ID[s]) ? null : 'That chair is empty.'),
    effects: [], hidden: [{ flag: 'pointed', v: 'right', if: is(s) }, { flag: 'accused_right', if: is(s) }, { flag: 'pointed', v: 'wrong', if: isnt(s) }, { loyalty: -20, seat: s, if: isnt(s) }].concat(STRIKE()),
    outcome: S => (is(s)(S) ? (typeof SAID[s].yes === 'function' ? SAID[s].yes(S) : SAID[s].yes) : SAID[s].no(MEANWHILE[T(S)])),
  })).concat([{
    id: 'sit', label: 'Sit down again', hint: "You thought that you were sure. You aren't.",
    effects: [{ dread: -3, why: SAT }, { lords: -3, why: SAT }], hidden: STRIKE(),
    outcome: `"He was tired," you say, "and those stairs are steep." You sit down, and knock over your cup. At the high table somebody lets out a long breath. It was one of your own council, and you can't tell which.`,
  }]),
});
function STRIKE() { return [{ later: 'strike_c', in: 0, if: is('chancellor') }, { later: 'strike_m', in: 0, if: is('marshal') }, { later: 'strike_w', in: 0, if: is('whisperer') }]; }
// how hard they hit: what was done with the doors, and whether they had been fed lies or warned
const taken = S => !!(S.traitor && S.traitor.exposed) && !!flag(S, 'judged');
const might = S => (taken(S) ? 0 : 2) + (flag(S, 'feast_door') === 'own' ? -1 : flag(S, 'feast_door') === T(S) && !taken(S) ? 1 : 0) + (flag(S, 'traitor_warned') && !taken(S) ? 1 : 0) + (flag(S, 'pointed') === 'wrong' ? 1 : 0)
  - (flag(S, 'pointed') === 'right' ? 1 : 0) - (flag(S, 'fed_lies') ? 1 : 0) - (flag(S, 'said_less') ? 1 : 0) - (flag(S, 'sat_up_with') ? 1 : 0) - (flag(S, 'doors_counted') ? 1 : 0) - (flag(S, 'guest_friend') && guest(S) !== PATRON[T(S)] ? 1 : 0);
// what the three hours before were worth: the guest whose cup you filled, and whoever was on the north door when you asked their name
const beside = (S, o) => (guest(S) === PATRON[T(S)] ? o.patron : flag(S, 'guest_friend') ? o[guest(S)] || `` : ``);
const north = (S, o) => (flag(S, 'doors_counted') ? o[flag(S, 'feast_door')] || `` : ``);
const warned = S => !!flag(S, 'traitor_warned') && flag(S, 'pointed') !== 'right' && !taken(S);
const two = (...l) => l.filter(Boolean).slice(0, 2).join('');       // the scene has room for two of these, the weightier first
const one = (...l) => l.filter(Boolean).slice(0, 1).join('');       // and for one, where the trap that you had set is told as well
// a story battle at your own seat, in three strengths: the captains alone win about nine in ten, two in three, and two in five of them.
// why: what is different about fighting here and not there; what losing it brings is the same everywhere (feast_lost)
const TAKE = ' If you lose, the attackers take gold and burn a market, but your crown is not at stake.';
const fight = (foe, kind, o) => {
  const m = o || {}, k = m.k || 1, why = m.why + TAKE;
  return [
    Object.assign({ do: 'battle', foe, at: 'seat', win: 'feast_won', lose: 'feast_lost', size: +(0.92 * k).toFixed(2), kind, why, if: S => might(S) <= 0 }, m.walls ? { walls: true } : {}),
    Object.assign({ do: 'battle', foe, at: 'seat', win: 'feast_won', lose: 'feast_lost', size: +(1.05 * k).toFixed(2), kind, why, if: S => might(S) === 1 || might(S) === 2 }, m.walls ? { walls: true } : {}),
    Object.assign({ do: 'battle', foe, at: 'seat', win: 'feast_won', lose: 'feast_lost', size: +(1.2 * k).toFixed(2), kind, why, if: S => might(S) >= 3 }, m.walls ? { walls: true } : {}),
  ];
};
const STRUCK = [{ do: 'expose' }, { do: 'struck' }, { rel: -30, house: 'patron', why: "You are still alive. That wasn't the plan." }];
// The guesses on these three cards come from the chairs that are surely not the one: nobody asks the other.
const debts = S => (S.debt && S.debt.owed > 0 ? `your debts` : `your father's old debts`);
decision({
  id: 'strike_c', kind: 'chain', title: S => (taken(S) ? 'The bank\'s men stand at every door' : 'The bank locks the doors'), scene: 'feast', speaker: 'none', order: 0, urgent: true, long: true,
  text: S => `Mister Sallow, from the Merrow Bank, stands up at dessert and reads ${debts(S)} aloud. ` + (taken(S)
    ? `At the third one he looks around for Osric, who isn't there any more. Then he looks at ` + (flag(S, 'feast_door') === 'chancellor' ? `the hired guards. ` : `his own sixty clerks. `) + `They were going to lock you in now, and Osric was going to give them the keys.\nSo they have no keys. But there are ` + (flag(S, 'feast_door') === 'chancellor' ? `forty of them, and they are standing in front of every door.` : `sixty of them, five to every door, and they have pushed your own guards aside.`) + ` Outside, others are loading your gold onto a wagon.`
    : `While he reads, ` + (flag(S, 'feast_door') === 'chancellor' ? `the hired guards lock all the doors from the inside. ` : `sixty of his clerks draw swords, overpower ` + ({ marshal: `the soldiers`, whisperer: `Ilse's people`, own: `your cooks and grooms` }[flag(S, 'feast_door')] || `the guards`) + ` at the doors, and lock everybody in. `) + ((S.res && S.res.gold) < 20 ? `What is left of your gold` : `Your gold`) + ` is already on a wagon to the river.` +
      two(warned(S) && ` You had told Osric that you knew, so he sent for more men.`,
        flag(S, 'fed_lies') && ` They think that half your guards are at the coast. They aren't.`,
        north(S, { marshal: ` Only the north door is still open. Quince is standing in it.`, whisperer: ` Only the north door is still open. The soup girl is standing in it.`, own: ` Only the north door is still open. Jem is standing in it.`,
          chancellor: ` Only the man at the north door hasn't turned his key. He is looking at you.` }),
        beside(S, { patron: ` Lady Ysolde is looking at her plate.`, dravane: ` "How very rude," says the Queen beside you.`, sarn: ` The Luminary asks them, please, to remember that they are guests.`, hollin: ` Beside you Thane Rowan takes off his coat at last.` })) +
      `\nOsric gave them the keys. He has sold you to the bank. So he is the one in your council who killed your father.`),
  options: [
    { id: 'doors', label: 'Fight for the doors', hint: 'Your guards against theirs, here between the tables.',
      effects: fight('merrow', 'hall', { why: 'All of them, here in the hall, against your household guard.' }), hidden: STRUCK,
      outcome: `You have a chair in your hands, and you don't remember picking it up. All over the hall people are getting to their feet. You can see each of them working out which side of the table they belong on.` },
    { id: 'pay', label: 'Pay them twice as much', hint: 'They are doing it for money. You could offer them more.',
      effects: [{ gold: -110, scale: true }, { lords: -8, why: 'They watched you buy your own doors back.' }], hidden: STRUCK.concat([{ later: 'feast_paid', in: 0 }]),
      council: { marshal: ["They'll take it and go. But your lords will never forget that you paid.", "They'll take your gold, and then they'll do it all the same.", "They had been paid for one evening, and you simply paid better."],
        whisperer: ["Nobody will die tonight, {grace}. But everybody here will know how you can be beaten.", "They'll ask you for more, and more. People like that always do.", "They were glad to get out. They had been paid to shut a door, not to die in front of it."] },
      outcome: S => `It takes every coin in the castle, and ` + (flag(S, 'silver_sold') ? `the candlesticks` : `your mother's silver`) + `. They count it on the high table, in between the plates, and one of them says thank you. Then they ` + (taken(S) ? `step away from the doors` : `unlock the doors again`) + `, as if nothing had happened.` },
    { id: 'wagon', label: 'Leave, and catch the wagon', hint: S => (taken(S) ? 'Your gold is on it. Your guests would stay here with those men.' : 'Your gold is on it. Your guests would stay here, locked in.'),
      effects: [{ rel: -5, house: 'all', why: 'You left them in there with the men from the bank.' }].concat(fight('merrow', 'road', { k: 0.8, why: 'Only the ones with the wagon, so there are fewer to beat.' })), hidden: STRUCK,
      council: { marshal: ["Fewer of them to fight. But your guests won't forget who left them behind.", "We'll be back before anybody has noticed that you were gone.", S => (taken(S) ? "Two hundred guests saw your empty chair, and those men at the doors." : "Two hundred guests saw the empty chair, and then the locked doors.")] },
      outcome: `You get out through the kitchen, with six riders and somebody else's horse. Behind you there is a noise like a great many plates.` },
  ],
});
decision({
  id: 'strike_m', kind: 'chain', title: S => (taken(S) || flag(S, 'fed_lies') ? 'Soldiers at your back gate' : 'Somebody opened the back gate'), scene: 'burning', speaker: 'none', order: 0, urgent: true, long: true,
  text: S => (taken(S)
    ? `Black flags are coming up the hill in the dark. Four hundred of Queen Seraphine's soldiers are at your back gate. They lift it on the left, as they have practised, and it doesn't move. It's locked. Sir Brannoch was going to open it for them, and he isn't here any more. From the wall you can hear them arguing about it.\nThen they go and fetch a tree, to break it down.`
    : (flag(S, 'fed_lies')
      ? `Black flags are coming up the hill in the dark. Four hundred of Queen Seraphine's soldiers are at your back gate. They lift it on the left, as they have practised, and it jams. You had it turned round. Sir Brannoch stands in the yard with a third of your army, and listens.`
      : (flag(S, 'pointed') === 'right' ? `Four minutes later black flags are coming up the hill in the dark. The back gate is open, as he said, and four hundred of Queen Seraphine's soldiers are marching in. ` : `Black flags are coming up the hill in the dark. Somebody has opened the back gate, and four hundred of Queen Seraphine's soldiers are marching in. `) +
        `In the yard Sir Brannoch is waiting for you, in your father's old coat, with a third of your army behind him.`) +
      (flag(S, 'fed_lies') ? one : two)(warned(S) && ` You had told him that you knew, so he sent for more men.`,
        north(S, { marshal: ` Quince has run from the north door to tell you, holding on to his helmet.`, whisperer: ` The soup girl has locked the north door, all by herself.`, own: ` Jem is holding the north door with his pitchfork.`,
          chancellor: ` All the hired guards have run away, except the one at the north door.` }),
        beside(S, { patron: ` The Queen's chair is empty.`, merrow: ` Lady Ysolde has found your treasury, and is sitting on it.`, sarn: ` The Luminary rolls up his sleeves and asks for hot water.`, hollin: ` Thane Rowan takes off his coat at last.` })) +
      `\nBrannoch has sold you to the Queen. So he is the one in your council who killed your father.`),
  options: [
    { id: 'gate', label: 'Hold the gate', hint: "It's only wide enough for six men at a time.",
      effects: fight('dravane', 'gate', { why: 'All of them, at the gate. People from the town help you to hold it.' }), hidden: STRUCK,
      outcome: `Somebody pushes your arm through the wrong strap of your shield. All the way down the stairs you can hear your guests above you, asking one another if this is part of the show.` },
    { id: 'town', label: 'Give up the lower town', hint: 'Shut the inner gate, and fight from the wall. People live down there.',
      effects: [{ commons: -7, why: 'You shut the gate, and they were still outside it.' }, { pop: -1, p: 'seat' }].concat(fight('dravane', 'wall', { k: 0.85, walls: true, why: 'You stand on the wall, and they have to climb it. Fewer of them get that far.' })), hidden: STRUCK,
      council: { chancellor: ["The wall is easier to hold. But the people down there will never forget it.", "There is time, {grace}. They will all be inside before you shut the gate.", "The soldiers were already in the lower streets, and the gate couldn't wait."],
        warden: ["You'll be safer up there, child. And you'll hear them knocking for the rest of your life.", "They'll understand, child. They would have done the same.", "They had their children on their backs, and they saw you up on the wall."] },
      outcome: `The inner gate comes down. People are still arriving on the other side of it. You make yourself stand where you can see them, and where they can see you.` },
    { id: 'price', label: 'Ask what they want', hint: 'Gold, certainly. And you would have to go out there and ask.',
      effects: [{ gold: -110, scale: true }, { honor: -7, why: 'You went down on your knees to an enemy.' }, { lords: -5, why: 'You went down on your knees to an enemy.' }, { rel: 10, house: 'dravane' }], hidden: STRUCK.concat([{ flag: 'knelt' }, { later: 'feast_paid', in: 0 }]),
      council: { chancellor: ["They'll take your gold and go home. But they'll make you pay with more than gold.", "Gold is all that they want, {grace}. Nobody will think the worse of you for it.", "An army that goes home with nothing but gold is laughed at. They needed a story to tell."],
        whisperer: ["The Queen will like you better for it. Your lords won't.", "She won't stop now for gold, {grace}. She has waited too long for this.", "A battle would have cost her two hundred soldiers. This cost her nothing."] },
      outcome: `You walk out to them over the grass, in your good shoes. The Queen's captain wants gold, and he wants to see you kneel. You do both, and they go home. He couldn't have been kinder about it. It's a long way back, with wet knees.` },
  ],
});
const BELLS = 'If your Commons are at 50 or more, the town comes, and stops half of them on the way.';
decision({
  id: 'strike_w', kind: 'chain', title: S => (taken(S) ? 'Somebody begins to sing in the dark' : 'All nine hundred candles go out'), scene: 'burning', speaker: 'none', order: 0, urgent: true, long: true,
  text: S => (taken(S)
    ? `Half of the candles go out, and a man near the door begins to sing. It's a holy song from Sarn. You know the tune, because Ilse always hummed it. Nobody joins in, and you can hear him decide to go on alone. Believers from Sarn are coming up the hill, with torches and knives.\nIlse was going to open the doors for them, and lead them to you. She isn't here any more, and they don't know where to go.`
    : (flag(S, 'pointed') === 'right' ? `Now it's dark in the whole hall. ` : `All nine hundred candles go out at once. `) + `Somewhere a man begins to sing. It's a holy song from Sarn, and you know the tune. Ilse, your spy, always hums it. ` +
      (flag(S, 'fed_lies')
        ? `Forty of the waiters run to the north door with knives, and find three musicians and a harp. You had told your dog that you would sit there.`
        : `You hear knives being drawn. Some of the waiters are believers from Sarn, and more are coming up the hill with torches.`) +
      (flag(S, 'fed_lies') ? one : two)(warned(S) && ` You had told Ilse that you knew, so she sent for more.`,
        north(S, { marshal: ` "I've shut the north door, {grace}!" shouts Quince. His voice cracks.`, whisperer: ` At the north door something crashes, like a soup bowl on somebody's head.`, own: ` "Which ones do I hit?" shouts Jem.`,
          chancellor: ` Somebody is leaning against the north door, and holds it shut.` }),
        beside(S, { patron: ` The Luminary's chair is still warm, and it's empty.`, dravane: ` Behind the Queen a yellow eye opens. It gives good light.`, merrow: ` "Don't move," says Lady Ysolde in your ear. "I've counted the steps."`, hollin: ` Somewhere on your right a man is taking off his coat.` })) +
      `\nIlse had hired the waiters. So she is the one in your council who killed your father.`),
  options: [
    { id: 'dark', label: 'Fight in the dark', hint: "You know this hall. They don't.",
      effects: fight('sarn', 'hall', { why: 'All of them, here in the hall, against your household guard.' }), hidden: STRUCK,
      outcome: `You crawl along under the high table, on your hands and knees, between the shoes. They won't put that in the songs. You come out beside your own guards, and one of them very nearly kills you.` },
    { id: 'light', label: 'Light the hall with the magic fire', hint: 'You would see who has a knife. It will tire {warden}.',
      effects: [{ ember: -3 }].concat(fight('sarn', 'hall', { k: 0.7, why: 'A third of them never get as far as you.' })), hidden: STRUCK.concat([{ rel: -5, house: 'hollin', why: 'It snowed in Hollin that night, after a warm week. They say that it was your fire.' }]), agenda: null,
      council: { marshal: ["When they can see your guards, {grace}, a good many of them will run.", "Then they can see you, too, and they'll all come straight for you.", "They had been told that it would be dark. They were only brave in the dark."],
        warden: [null, "It will tire me, child. It won't hurt anybody else.", "The warmth came from Hollin that night. That is why it snowed there.", 'fire_tally_2'] },
      outcome: `The fire comes up out of the floor, into every candle and every lamp. For one second you see it all: who is standing, who has a knife, and who is only holding somebody's hand. Then you hear a good many knives fall on the floor.` },
    { id: 'bells', label: 'Ring the town bells', hint: 'If the people in the town like you, they will come.',
      effects: [{ do: 'battle', foe: 'sarn', at: 'seat', win: 'feast_won', lose: 'feast_lost', size: 0.55, kind: 'hall', why: BELLS + TAKE, if: S => S.estates.commons >= 50 },
        { do: 'battle', foe: 'sarn', at: 'seat', win: 'feast_won', lose: 'feast_lost', size: 1.15, kind: 'hall', why: BELLS + TAKE, if: S => S.estates.commons < 50 }], hidden: STRUCK,
      council: S => (S.estates.commons >= 50
        ? { marshal: ["They'll come, {grace}. They like you.", "Nobody will come. It's the middle of the night.", "You have been good to them, and they got out of bed for you."] }
        : { marshal: ["Nobody will come, {grace}. You haven't given them any reason to.", "They'll come. They always come when that bell rings.", "They looked out of their windows, saw that it was for you, and shut them again."] }),
      outcome: S => (S.estates.commons >= 50
        ? `For a long time there is only the bell. Then, under the singing, you hear another noise, with no tune in it at all. It's the people from the lower town. They have brought pitchforks, rolling pins and a ladder.`
        : `The bell rings and rings. Down in the town a light goes on in one window after another. Then, one after another, the shutters close.`) },
  ],
});
const NEXT = [{ later: 'one_question', in: 0, if: S => !flag(S, 'judged') }];
decision({
  id: 'feast_won', kind: 'chain', title: 'Forty-one people are dead', scene: 'feast', speaker: 'none', order: 0, urgent: true, long: true,
  text: S => (chose(S, 'strike_c') === 'wagon' ? `You have won, and the wagon with your gold is back before midnight. ` : T(S) === 'whisperer' && !taken(S) ? `You have won. It was over before anybody had found a light. ` : `You have won. It was over before the candles had burned down. ` + (T(S) === 'chancellor' ? `The wagon with your gold had got stuck at the river. ` : ``)) +
    `The pies are still warm. But forty-one people are dead, yours and theirs. Somebody has laid them side by side under the long tablecloths, and put a napkin under every head. ` +
    north(S, { marshal: `The fourth from the end is Quince, with his helmet on his chest. `, whisperer: `The fourth from the end is the soup girl. She really had only brought the soup. `,
      own: `The fourth from the end is Jem. Cook is sitting on the floor beside him. `, chancellor: `The fourth from the end is the man from the north door. You never learned his name. ` }) + `\nThe musicians would like to know if they should go on playing.`,
  options: [
    { id: 'names', label: 'Write down all their names', hint: 'All forty-one. Also the ones who came to kill you.',
      effects: [{ honor: 5 }, { commons: 4, why: 'Some of the dead were from the town, and nobody had ever written down their names.' }], hidden: NEXT,
      council: { warden: ["It will take you all night, child. But people will remember that you did it.", "Nobody will thank you for it, child. Go to bed.", "In the morning the whole town knew about it, and some of them came to read the list."] },
      outcome: `It takes until three in the morning. There is one man that nobody knows. He has a clean collar, and a letter in his pocket, which says that his cow is better. So you write: "A man with a brown beard. His cow is better."` },
    { id: 'play', label: 'Ask them to play', hint: 'Two hundred guests want to see how you take it.',
      effects: [{ lords: 6, why: 'You had just fought for your life, and you asked for music.' }, { dread: 3, why: 'Nobody who saw your face that evening has forgotten it.' }], hidden: NEXT,
      council: { chancellor: ["The lords will admire it, {grace}. They'll talk about it for years.", "They'll say that you have no heart.", "They were all very frightened, and they were glad to see somebody who wasn't."],
        marshal: ["They'll be a little afraid of you after this. That does no harm.", "They'll be ashamed, {grace}, and go home.", "Nobody wanted to be the first to get up and leave."] },
      outcome: `They play the song that they were going to play anyway. The lords sit up straight and eat their pudding. They will tell their grandchildren about this evening. Not one of them will be able to say what the pudding was.` },
    { id: 'chair', label: "Sit down in your father's chair", hint: 'You have been on your feet since noon.',
      effects: [{ keepers: 3, why: "The blessing is always spoken from that chair. Since he died there hadn't been one." }, { lords: 3, why: 'They had wondered if you would ever dare to sit in it.' }], hidden: NEXT,
      outcome: `It's a very uncomfortable chair. You never knew that about him. He sat in it for thirty years, and people always said how stern he looked.` },
  ],
});
// What had happened before there was anything to answer. The card shows it once, above the answers (done: true).
const TOOK = { gold: -45, scale: true, why: 'What they took with them, before you could answer.', done: true }, STALLS = { raze: 'market', p: 'seat', why: 'They burned the stalls on their way out.', done: true };
decision({
  id: 'feast_lost', kind: 'chain', title: 'What they took', scene: 'ashes', speaker: 'none', order: 0, urgent: true, long: true,
  text: S => `You couldn't stop them. ` + by(S, {
    chancellor: `The bank's men have taken all the gold that their wagon could carry. Then they swept the floor of your treasury, and left you a receipt. `,
    marshal: `For an hour the Queen's soldiers held your gate, and then they went. They took your horses, your gold, and the armoury door. `,
    whisperer: `The believers from Sarn took your gold, but it was paper that they had come for. They have burned your father's desk, and half of your library. `,
  }) + north(S, { marshal: `They tied Quince to the north door with his own belt. He won't stop saying sorry. `, whisperer: `They locked the soup girl into the pantry. She bit two of them first. `, own: `Jem has a black eye. His pitchfork is gone, and so is the napkin. `,
    chancellor: `The man from the north door is gone. He left his key on your plate. ` }) + `They had orders not to hurt you. You know that from a boy whom they left behind, with a broken shoulder. He is about fifteen. He would like you to know that he was only there to hold a torch.`,
  options: [
    { id: 'boy', label: 'Get a doctor for him', hint: 'He came here tonight with the people who robbed you.',
      effects: [TOOK, STALLS, { gold: -25, scale: true, why: 'What the doctor asked.' }, { honor: 4 }], hidden: NEXT,
      council: { whisperer: ["He'll tell us all he knows, {grace}. It won't be much.", "He'll tell us every name, {grace}. Boys always know everything.", "Nobody tells anything to the boy who holds the torch."] },
      outcome: S => `He cries while the doctor sets the bone, and says sorry for crying. Then he tells you everything he knows. It isn't much. ` + by(S, { chancellor: `A man with a black ribbon on his hat had paid them`, marshal: `They had practised it for weeks, on a gate in a field`, whisperer: `A priest had blessed them before they left` }) + `, and there had been soup.` },
    { id: 'count', label: 'Count what you have left', hint: "It won't take long.",
      effects: [TOOK, STALLS, { commons: -3, why: 'Their stalls were still burning, and you were counting.' }], hidden: NEXT,
      council: { chancellor: ["You'll know where you stand, {grace}. But the people will see what you looked after first.", "It will calm everybody, {grace}, to see you at work.", "They were standing in the square with buckets, and nobody came."] },
      outcome: `Some spoons. A good many chairs. And nearly all of your people. You hadn't expected that number to be so high. You count them again, on your fingers, to be sure.` },
    { id: 'hang', label: 'Hang him at the gate', hint: 'Somebody has to pay for this, where everybody can see it.',
      effects: [TOOK, STALLS, { dread: 8 }, { honor: -5, why: 'He was fifteen, and had only held a torch.' }], hidden: NEXT,
      council: { marshal: ["They'll be afraid of you. And they'll remember how young he was.", "They'll be afraid of you, and that's all. Nobody will ask how old he was.", "He hung at the gate all day, and everybody who came in could see it."] },
      outcome: `It's done before it's really light. In the morning his torch is still there. He had leaned it against the wall, very carefully, so that it wouldn't set fire to anything.` },
  ],
});
decision({
  id: 'feast_paid', kind: 'chain', title: 'Nobody was killed', scene: 'feast', speaker: 'none', order: 0, urgent: true, long: true,
  text: S => `You paid them, and they went away. ` + (T(S) === 'chancellor' ? `Even the wagon is back in your yard, with the same man driving it. He would like somebody to sign for it. ` : ``) + `Nobody was killed. Your guests say so again and again, while they look for their coats. They are all very kind about it. By midnight the hall is empty, except for you, and nine kinds of pie, and the guards at the far door` + (flag(S, 'judged') ? `, who don't know where to look.` : `. Between them stands ${FIRST[T(S)]}.`),
  options: [
    { id: 'pies', label: 'Give the pies to the town', hint: 'All nine kinds, tonight, while they are still warm.',
      effects: [{ commons: 6 }], hidden: NEXT,
      council: { warden: ["They'll love you for it, child. Pie is pie.", "They'll say that you gave them what the lords had left over, child.", "Nobody in the town had ever tasted nine kinds of pie."] },
      outcome: `Your men carry them down the hill on doors, with a man at each corner. For years afterwards there are people in Cinderfell who think of it as the best night of their lives.` },
    { id: 'sit', label: 'Stay where you are', hint: S => (flag(S, 'judged') ? 'Until the last candle has gone out.' : `${FIRST[T(S)]} can wait. You had to wait, too.`),
      effects: [{ dread: 4, why: 'You sat there until the last candle, and nobody dared to say a word.' }], hidden: NEXT,
      outcome: S => `The candles go out by themselves, one after another. When there are only three left, ` + (flag(S, 'judged') ? `you get up, and put those out yourself, with your fingers.` : `you tell the guards to bring ${FIRST[T(S)]} over to you.`) },
  ],
});

decision({
  id: 'one_question', kind: 'chain', title: S => `${FIRST[T(S)]} killed your father`, scene: 'council', speaker: 'none', order: 0, urgent: true, long: true,
  text: S => by(S, {
    chancellor: `Osric has put his chain of office on the table. "Nobody pushed him, {grace}," he says. "I put poppy juice in his milk, and it makes you sleep. ` + (chose(S, 'osric_cup') === 'maid' ? `At eleven I washed the cup. ` : `He thanked me for it. `) + `Then he went down to his fire, and fell asleep on the stairs. He was going to put that fire out. The Merrow Bank lends to us because of that fire. They told me to stop him, or they'd take the whole kingdom. I asked him why, four times. He said that I'd hear it at the Feast."`,
    marshal: `They have let Sir Brannoch sit down, because of his bad knee. "I've buried four thousand men for your family," he says. "Then Queen Seraphine offered me a war without a battle. Just one man, who went down those stairs alone every night. She would get the kingdom, and nobody else would have to die. And I'd get my daughter back. Wenna." He looks at his hands. "So I sent the guard away, and waited in the dark," he says. "I didn't push him hard."`,
    whisperer: `Ilse has laid her hands on the table, where everybody can see them. "He thought that I had come to light his way," she says. "He gave me his arm. Those stairs are steep." When she was four, and nearly dead, the temple in Sarn took her in. She has only ever worked for them, and never for you. "He was going to tell everybody something about the fire," she says. "A priest told it to a village once. I was there. They burned down the shrine, with the sick still in it."`,
  }),
  options: [
    { id: 'say', label: 'What was he going to say?', hint: 'Your father died for it, and you still don\'t know.',
      effects: [], hidden: [{ flag: 'asked_traitor', v: 'say' }, { later: 'judge', in: 0 }],
      outcome: S => by(S, {
        chancellor: `"I don't know," says Osric. "I killed my oldest friend in the middle of a sentence, and I never heard the end of it." He puts the chain straight against the edge of the table. "I should so like to know what it was."`,
        marshal: `"I never asked," says Brannoch. "He tried to tell me once, on the wall at Eskarne, twenty years ago. Tell me afterwards, I said. We were busy." He rubs his knee. "He never tried again."`,
        whisperer: `"I read all ten pages before I burned them," says Ilse. "He wasn't a good writer. But it was all true." She moves the candle, so that it doesn't shine in your eyes. "I won't tell you. I'd rather you hated me than knew it."`,
      }) },
    { id: 'know', label: 'Did he know that it was you?', hint: 'At the very end.',
      effects: [], hidden: [{ flag: 'asked_traitor', v: 'know' }, { later: 'judge', in: 0 }],
      outcome: S => by(S, {
        chancellor: `"He said that the stairs seemed longer than usual," says Osric. "He asked me to sit with him. If he had known, he'd have said so." He is looking for his spectacles. They are on his nose. "Afterwards I put his collar straight. Nobody else knew how he liked it."`,
        marshal: `"He turned round," says Brannoch. "He saw me standing there in the dark. And he said, 'Is it your knee? Take my arm.'" He wants to say something else. He can't.`,
        whisperer: `"No," says Ilse. "He thought that he had slipped. He was only tired, he said, and would I mind staying with him?" She hides her hands. "I didn't mind. I stayed until it was over. They say that it was an hour. I would have said that it was longer."`,
      }) },
    { id: 'me', label: S => by(S, { chancellor: 'You taught me to count', marshal: 'You taught me to ride', whisperer: 'Was any of it real?' }), hint: S => (is('whisperer')(S) ? 'The soup, and the dog, and all those years.' : "It isn't really a question."),
      effects: [], hidden: [{ flag: 'asked_traitor', v: 'me' }, { later: 'judge', in: 0 }],
      outcome: S => by(S, {
        chancellor: `"With biscuits," says Osric. "You always ate them before we had finished the sum." Then he puts a hand over his eyes. There isn't a sound in the room, except for the guards, who are trying not to hear it.`,
        marshal: `"You fell off," says Brannoch, "and you got straight back on. I went in to tell your father. He had been watching from the window, white as a sheet. 'Don't tell them that I saw,' he said."`,
        whisperer: `"I'm a very good liar," says Ilse. "But the dog really did like me." She thinks about it. "And the soup, when you were sick. Nobody had told me to do that."`,
      }) },
  ],
});
decision({
  id: 'judge', kind: 'chain', title: S => `What happens to ${FIRST[T(S)]}?`, scene: 'council', speaker: 'none', order: 0, urgent: true,
  text: S => `${FIRST[T(S)]} has confessed. It's nearly morning, and everybody is waiting for you. There is a cell under the castle. There is a road out of the country. And in the yard there is a block, with clean straw around it. {warden} has stopped crying. The guards are all looking at the wall.\n${FIRST[T(S)]} watches you very patiently, as you might watch a child who is looking for the right word.`,
  options: [
    { id: 'block', label: S => `Cut off ${pr(S, T(S))[2]} head`, hint: 'That is the law, for murder.',
      effects: [{ dread: 7 }, { lords: 5, why: 'It was the law, and they came to see if you would do it.' }, { rel: -8, house: 'patron', why: 'You have beheaded their best spy.' }], hidden: [{ flag: 'judged', v: 'block' }, { do: 'seat_falls', seat: 'traitor', fate: 'dead' }],
      council: { marshal: ["Your lords will be satisfied, {grace}. And everybody will be a little more afraid of you.", "Your lords will say that you ought to have shown mercy.", "Every one of them has servants of his own, and lies awake at night."],
        chancellor: ["The lords will say that it was right. And one great house will never forgive you.", "After this all the great houses will leave us in peace.", S => by(S, { chancellor: "One of them won't. Lady Ysolde has lost a good spy, and she knows that you know it.", marshal: "One of them won't. Queen Seraphine has lost a good spy, and she knows that you know it.", whisperer: "One of them won't. The Luminary has lost a good spy, and he knows that you know it." })] },
      outcome: S => by(S, {
        chancellor: `He asks for a moment, and uses it to tidy the straw. Then he asks if somebody would hold his spectacles. Nobody moves. So you do it.`,
        marshal: `He can't kneel down, because of his bad knee. Two of his own soldiers help him. One of them holds on to his sleeve until the end.`,
        whisperer: `She hums all the way across the yard. You know the tune by now. It stops in the middle.`,
      }) },
    { id: 'cell', label: S => `Lock ${pr(S, T(S))[1]} up for life`, hint: S => `You will always know that ${pr(S, T(S))[0]} is down there.`,
      effects: [{ honor: 5, why: 'You had the right to kill, and you didn\'t.' }, { lords: -4, why: 'They think that a murderer ought to die for it.' }], hidden: [{ flag: 'judged', v: 'cell' }, { do: 'seat_falls', seat: 'traitor', fate: 'jailed' }],
      council: { chancellor: ["People will honour you for it. The lords will call it weak.", "Nobody will blame you for it, {grace}. Everybody has seen enough blood.", "On their own land the lords hang people for a deer."],
        whisperer: ["The lords will grumble about it, {grace}. They wanted to see blood.", "The lords will be glad that it ended so quietly.", "They had got up before dawn to see it, and there was nothing to see."] },
      outcome: S => by(S, {
        chancellor: `In the spring some account books come up from his cell. You hadn't asked for them. They are all finished, and correct to the last penny. This time nothing is hidden in them.`,
        marshal: `You give him the cell with a window onto the yard. After a month or so you hear him through the bars. He is telling one of the new soldiers what is wrong with his elbows.`,
        whisperer: `You have told the jailers not to say a word in front of her. In the spring she sends you a note, the only one she ever writes. She doesn't ask to be let out. She asks if they could please be allowed to gossip.`,
      }) },
    { id: 'patron', label: S => by(S, { chancellor: 'Send him back to the bank', marshal: 'Send him back to the Queen', whisperer: 'Send her back to Sarn' }), hint: 'Alive, and through the front gate.',
      effects: [{ rel: 6, house: 'patron' }, { commons: 3, why: 'People in the town are glad when nobody has to die.' }, { lords: -6, why: 'You let a murderer go home.' }], hidden: [{ flag: 'judged', v: 'patron' }, { do: 'seat_falls', seat: 'traitor', fate: 'exiled' }],
      council: { marshal: ["Your lords will be furious. A murderer goes home, and they have to watch.", "It will look strong, {grace}. Even the lords will see that.", "They had wanted to see somebody punished, and they saw an open gate."],
        whisperer: ["They'll be grateful over there, {grace}. Your lords won't be.", "They'll laugh at us over there, and tell everybody.", "They had expected a head in a box."] },
      outcome: S => by(S, {
        chancellor: `You send him to the Merrow Bank in the bank's own wagon, and you ask them for a receipt. They give you one. "One chancellor," it says. "Used."`,
        marshal: `He goes on his own horse, because nobody wants to be the one who takes it from him. Later you hear that Wenna met him at the Queen's gate, and that neither of them knew what to do with their arms.`,
        whisperer: `She walks there. It takes her two weeks. They say that she passed the Luminary on the steps as if he weren't there, and went into the temple. She hasn't spoken to anybody since.`,
      }) },
  ],
});

// ------------------------------------------------------------------- everybody else at the table
const SUSPECTS = `For a whole year they sat at your table, and knew that you thought one of them was a murderer.`;
decision({
  id: 'the_other_two', kind: 'story', title: 'The two who were innocent', scene: 'council', speaker: 'none', order: 24, patient: 14,
  trigger: S => !!flag(S, 'judged') && !chose(S, 'taken_wrong') && flag(S, 'pointed') !== 'wrong' && S.t >= 11 && S.t <= 17 && S.t > seen(S, 'judge') &&
    ['osric', 'brannoch', 'ilse'].filter((p, i) => sits(S, ['chancellor', 'marshal', 'whisperer'][i], p)).length === 2,
  text: S => by(S, {
    chancellor: `Sir Brannoch and Ilse want to see you, both together. That has never happened before. ${SUSPECTS} "I used to practise it," says Brannoch. "What I'd say, when you said my name." "So did I," says Ilse. "I was going to cry," she tells him. "I had already worked out where."`,
    marshal: `Osric and Ilse want to see you, both together. That has never happened before. ${SUSPECTS} "I had written my will," says Osric. "It took an afternoon." "I had found a boat for Osric," says Ilse. Osric turns round to her. "I didn't know that," he says. "No," says Ilse. "And I hear that you get seasick."`,
    whisperer: `Osric and Sir Brannoch want to see you, both together. They have been drinking. ${SUSPECTS} "He thought that it was me," says Osric. "I thought that it was him," says Brannoch. "We've been so polite to each other," says Osric. He begins to laugh, and he can't stop.`,
  }),
  options: [
    { id: 'sorry', label: 'Say that you are sorry', hint: 'A ruler hardly ever does that.',
      effects: [{ loyalty: 12, seat: 'all' }, { lords: -3, why: 'A servant heard you say it, and so the lords have heard it, too.' }], hidden: [{ flag: 'said_sorry' }],
      outcome: `Neither of them knows what to say. In the end one of them remarks that it looks like rain. All three of you agree about that, very warmly, until it's time to go to bed.` },
    { id: 'again', label: "Say that you'd suspect them again", hint: "It's true.",
      effects: [{ dread: 4, why: 'You don\'t trust anybody, and you say so.' }, { lords: 4, why: 'They like a ruler who can\'t be fooled twice.' }, { loyalty: -3, seat: 'all' }], hidden: [],
      outcome: `"Good," says one of them. "So you should." But they don't sit as close to you that evening. From then on somebody always leaves the door of the council room a little open.` },
    { id: 'drink', label: "Open your father's best bottle", hint: 'He was saving it. He never said what for.',
      effects: [{ loyalty: 7, seat: 'all' }, { gold: -10, why: 'Three more bottles, after the first one.' }], hidden: [{ flag: 'good_bottle' }],
      outcome: S => `It has turned to vinegar. You all drink it. Toward morning one of them tells a story about ${FIRST[T(S)]}, a funny one, from years ago, and gets nearly to the end before remembering.` },
  ],
});
// the innocent who was accused, once everybody knows better. ctx.seat is the one wronged
const WR = { chancellor: 'wronged_c', marshal: 'wronged_m', whisperer: 'wronged_w', warden: 'wronged_t' };
const wronged = S => Object.keys(WR).filter(s => flag(S, WR[s]) && T(S) !== s)[0] || null;
const HIM = { chancellor: PRON.he, marshal: PRON.he, whisperer: PRON.she, warden: PRON.she };
// whoever has been sitting in that chair since, when it is wanted back
const GIVES = {
  mara: `Mara has got up already, with her cushion under her arm. The chair was always too close to the window, she says.`,
  corwin: `Red Corwin has torn up his contract, and is looking for somewhere to put the pieces.`,
  tansy: `Tansy has got up already. She would rather do the soup, she says.`,
  ansel: `Brother Ansel holds out the rake, with the handle forward. You have never seen anybody so glad.`,
};
const SORRY = 'They don\'t like to hear a ruler say sorry.';
decision({
  id: 'the_wrong_one', kind: 'story', title: (S, c) => `${FIRST[WR[c.seat] ? c.seat : 'chancellor']} was innocent`, scene: 'council', speaker: 'none', order: 4, urgent: true,
  trigger: S => !!flag(S, 'judged') && S.t >= 10 && !!wronged(S) && S.t >= seen(S, 'judge'),
  setup: S => ({ seat: wronged(S) }),
  text: (S, c) => {
    const seat = WR[c.seat] ? c.seat : 'chancellor', n = FIRST[seat], fate = flag(S, WR[seat]) || 'cell';
    const first = `You accused ${n} of killing your father, and it was ${FIRST[T(S)]}. `;
    if (fate === 'cell') return first + `You go down to the cell yourself, with the key. ` + ({
      chancellor: `Osric has swept the floor, and is sitting on the edge of his bed. He has got very thin. "It was quite a reasonable mistake," he says. "I have been over your sums, {grace}. You got one thing wrong, early on, and after that it all came out wrong."`,
      marshal: `Sir Brannoch always gets up when you come in. He doesn't get up. "I could hear them drilling out there," he says. "They keep dropping their left arm. I shouted it to them, the first week." He rubs his knee. "They couldn't tell where it was coming from."`,
      whisperer: `Ilse knows already. She has got smaller. "The jailers talk," she says. "You needn't say anything, {grace}. I would only remember it. I remember everything. That's the trouble with me."`,
      warden: `Mother Thessaly is sitting in the jailer's own chair, and he is holding her wool for her. "There you are," she says, as if you had been out late. "Sit down, you look dreadful." It hasn't even crossed her mind that you might want to be forgiven.`,
    })[seat];
    if (fate === 'block') return first + `You had ${HIM[seat][1]} beheaded, and buried in the corner by the north wall, without a name. Now you stand there for so long that you get wet. The gravedigger comes over, with his hat in his hands. Would you like something written on the stone, he asks. And should the grave stay in this corner?`;
    return first + `You sent ${HIM[seat][1]} away. ` + ({
      chancellor: `After two months your people find him in a fishing village. He teaches eight children to count, for a bed and his food, and your man has to wait outside until the lesson is over. He will certainly come back, he says. But he would like to finish the school year.`,
      marshal: `After two months your people find him in a field of turnips. He is guarding it for a widow, and has dug a ditch around it. "Who is training the new soldiers?" he asks, and your man tells him. He walks to the end of the ditch and back. "Well, that won't do," he says.`,
      whisperer: `After two months your people still haven't found her. She finds them. One of your men wakes up at an inn, and there is a note in his boot. "Yes, I've heard," it says. "You can stop looking. I'm in the next room."`,
      warden: `After two months your people find her in Harrowdale, where she is looking after a house full of sick people. She has kept her bag packed the whole time, under her bed. "I told them that it was only a mistake," she says to your man. "They'll send for me, I said."`,
    })[seat];
  },
  options: [
    { id: 'sorry', label: 'Say it in front of everybody', hint: 'As loudly as you said the other thing.',
      effects: [{ honor: 8 }, { lords: -5, why: SORRY }, { commons: 4, why: 'Nobody up there had ever said sorry to anybody before.' }],
      hidden: [{ flag: 'righted' }].concat(Object.keys(WR).map(s => ({ appoint: ID[s], seat: s, if: (S, c) => c.seat === s && flag(S, WR[s]) !== 'block' }))),
      council: { marshal: ["The people will honour you for it. Your lords won't like it at all.", "Everybody will think that you are weak, {grace}.", "Most people have been blamed for something that they didn't do."],
        chancellor: ["The people will think more of you. The lords will think less.", "The lords will respect it, {grace}. They all make mistakes.", "They do all make mistakes. None of them has ever said so."] },
      outcome: (S, c) => (flag(S, WR[c.seat]) === 'block'
        ? `You have the hall filled with people, and you tell them that you killed somebody who had done nothing. It takes one breath. They don't know what to do. An old man at the back puts on his hat, thinks again, and takes it off.`
        : `You say it in front of the whole hall. ` + (GIVES[who(S, c.seat)] || `There is a new cushion on the old chair.`) + ` It's a long way from the door to that chair. ${FIRST[c.seat] || 'Nobody'} walks it alone, and nobody makes a sound.`) },
    { id: 'quiet', label: 'Put it right, quietly', hint: "It's nobody else's business.",
      effects: [{ gold: -50, scale: true }, { honor: 2 }], hidden: [{ flag: 'righted_quietly' }],
      outcome: (S, c) => (flag(S, WR[c.seat]) === 'block'
        ? `The grave is moved at night, to the south wall, where your own family lies. In the morning it has a new stone, with a name on it. Nobody says anything to you about it. Everybody has seen it.`
        : c.seat === 'warden' ? `You give her a small house with a good roof, next door to her sick people. At midwinter you send a pie. It comes back with one bite out of it, and a note about the pastry.`
          : `You give ${(HIM[c.seat] || PRON.they)[1]} a small house with a good roof, and enough to live on. Every midwinter you send a pie. Every time a polite letter of thanks comes back, in a handwriting that you would know anywhere.`) },
    { id: 'leave', label: 'Leave it as it is', hint: 'Nothing that you can say will help.',
      effects: [{ dread: 3 }, { honor: -5, why: 'Everybody knows it, and everybody was waiting for you to say it.' }], hidden: [{ flag: 'never_righted' }],
      outcome: `Perhaps you are right about that. But for years afterwards, whenever your council goes quiet, everybody is very careful not to look at one particular chair.` },
  ],
});
// named out loud in front of two hundred people, and it was not them. Each of them takes it at a different temperature
const pointedAt = S => { const s = chose(S, 'stand_and_point'); return flag(S, 'pointed') === 'wrong' && ID[s] && sits(S, s, ID[s]) ? s : null; };
decision({
  id: 'pointed_at', kind: 'story', title: (S, c) => `You called ${FIRST[c.seat] || 'somebody'} a murderer`, scene: 'council', speaker: S => pointedAt(S) || 'none', order: 3, urgent: true,
  cause: 'Because of whom you named at the Feast.',
  trigger: S => !!flag(S, 'judged') && S.t >= 11 && S.t <= 14 && !!pointedAt(S),
  setup: S => { const s = pointedAt(S); return s ? { seat: s } : null; },
  text: (S, c) => `At the Feast, in front of everybody, you said that ${FIRST[c.seat] || 'somebody'} had killed your father. It was ${FIRST[T(S)]}. ` + ({
    chancellor: `Osric hasn't been to dinner since. Tonight you go down to his office. "I looked behind me," he says, "to see who you meant." He goes on writing. "There wasn't anybody there, {grace}. I have kept your family's books for thirty years. And I looked behind me."`,
    marshal: `In thirty years nobody has heard Sir Brannoch shout indoors. Now they can hear him in the stables. "I'd have died for you! I was working out which door I'd do it at! And you put your arm up, and it was me!" Then he can't think of what comes next. He is still pointing. He puts his hand away.`,
    whisperer: `"You can't sleep on your left side," says Ilse. "You bite your thumb when you do sums. When you were eleven your dog died, and you told everybody that you had a cold." She hasn't sat down. "I know all that about you, {grace}. What did you think that you knew about me?"`,
  }[c.seat] || `There is an empty place at dinner, and everybody passes the salt around it.`),
  options: [
    { id: 'hall', label: 'Take it back in front of everybody', hint: 'In the same hall, and just as loudly.',
      effects: [{ loyalty: 16, seat: 'ctx' }, { lords: -4, why: SORRY }, { honor: 4 }], hidden: [{ flag: 'righted' }],
      outcome: (S, c) => ({
        chancellor: `You say that you were wrong, and about whom. This time he doesn't look behind him. He stands up, and bows, and sits down again, and asks the man beside him to pass the salt.`,
        marshal: `You say it standing up, with both arms at your sides. Brannoch has stood up, too, because you did. Now neither of you knows how to sit down again. In the end the whole hall stands up, to help.`,
        whisperer: `You say that you knew nothing about her, and that you had thought you did. Ilse finishes her pudding. In the morning there is a list on your pillow, of things that you don't know about her. Number one is that she can't swim.`,
      }[c.seat] || `It's easier than it was the first time. Nobody claps.`) },
    { id: 'here', label: 'Say sorry, here and now', hint: "It's smaller, and you both know it.",
      effects: [{ loyalty: 6, seat: 'ctx' }], hidden: [],
      outcome: (S, c) => ({
        chancellor: `"Thank you, {grace}," says Osric. "That's very kind." He turns the page, and goes on writing. The next evening he is at dinner again. He has asked for the chair with its back to the wall.`,
        marshal: `"Right," says Brannoch. He has lost his voice. "Right you are." He gets as far as the stairs. "I wouldn't have minded so much," he says, "if you'd looked sorry while you did it."`,
        whisperer: `"Thank you," says Ilse. "I'll remember that, too." She means it kindly. You had forgotten that she can't forget anything.`,
      }[c.seat] || `It doesn't take long.`) },
    { id: 'why', label: (S, c) => `Show ${(HIM[c.seat] || PRON.they)[1]} all your clues`, hint: 'You had your reasons, and you wrote them down.',
      effects: [{ loyalty: -5, seat: 'ctx' }, { lords: 3, why: 'You had reasons, and you don\'t apologise for them.' }, { dread: 2, why: 'You had reasons, and you don\'t apologise for them.' }], hidden: [],
      outcome: (S, c) => ({
        chancellor: `He puts on his spectacles, and goes through your ledger with a pencil. He is perfectly fair. "No, I see," says Osric. "I'd have said me." He has found a mistake in one of your dates. He corrects it, and gives you back the book.`,
        marshal: `He reads all of it, with his finger under the words. "That's good work, that," says Brannoch. "Better than I'd have done." He gives it back to you. "You could have asked me. I'd have said no. Then you'd have known."`,
        whisperer: `She reads it once, because she never needs to read anything twice. "It's very well done," says Ilse. "I would have hired you." At the door she stops. "You have spelled my name wrong," she says. "On every page."`,
      }[c.seat] || `It's a very good ledger. That is the worst thing about it.`) },
  ],
});

// ------------------------------------------------------------------- new faces
const vacant = (S, seat) => !!S.council && !!S.council[seat] && !S.council[seat].who && S.t !== 10 && S.t > Math.max(seen(S, 'judge'), seen(S, 'taken_wrong'));
const from = (S, h) => (!status(S, h) ? (owns(S, HOUSE[h].seat) ? `You hold ${PROVINCES[HOUSE[h].seat].name} now. Nobody there will come to yours.` : 'There is nobody left there to ask.') : status(S, h) === 'war' ? `You are at war with ${HOUSE[h].name}.` : null);
// Brother Ansel went out into the snow (cut_page, by_heart in north.js), and the night porter has his coat
const noAnsel = S => !!flag(S, 'ansel_went') || !!chose(S, 'by_heart');
// the chair was empty before the Feast, so it was she who hired the forty men that the bank had sent
const fooled = S => known('chancellor')(S) && !!S.traitor.struck && flag(S, 'feast_door') === 'chancellor' && !!S.council && !!S.council.chancellor && S.council.chancellor.t <= seen(S, 'feast_door');
decision({
  id: 'new_chancellor', kind: 'story', long: true, title: 'Who will look after your money?', scene: 'council', speaker: 'petitioner', speakerName: 'Mara Quill, the treasury clerk', order: 8, urgent: true,
  trigger: S => vacant(S, 'chancellor'),
  text: S => `You need a new chancellor. For now your treasury clerk, Mara Quill, has been doing the work` + (fooled(S) ? `. ` : `, because nobody told her not to. `) + `She has found six years of rent that nobody had asked for, and a goat that has been paid a pension since your grandfather's time. ` +
    (fooled(S) ? `She also hired the guards for the Feast. She had no idea that they were the bank's men, and she wants her money back. ` : ``) + `"I'd like the chair," she says. "And I'd like it moved closer to the window."` +
    (from(S, known('chancellor')(S) ? 'lanternford' : 'merrow') ? `` : known('chancellor')(S) ? `\nThe merchants of Lanternford would send you somebody, too, if you asked them.` : `\nBut Lady Ysolde, who owns the Merrow Bank, has offered you her nephew.`),
  options: [
    { id: 'mara', label: 'Give Mara the chair', hint: 'She will tell you when you are wrong. Out loud.',
      effects: [{ gold: 60, why: 'The rent that nobody had asked for.' }, { lords: -4, why: 'She is only a clerk, and she wants to see their receipts.' }], hidden: [{ appoint: 'mara', seat: 'chancellor' }],
      council: { marshal: ["She'll find money where nobody has looked. The lords won't like being looked at.", "She'll count the spoons, {grace}, and that will be all.", "In six years nobody had read those books right through to the end."],
        whisperer: ["She'll be good, {grace}. The lords will say that she's only a clerk.", "The lords will love her. She's the first one who answers their letters.", "She does answer their letters. She writes back how much they owe."] },
      outcome: `She moves the chair herself, that same evening, with a great deal of noise. Then she writes to everybody who owes you rent. The goat may keep its pension. She has gone through its papers, and they are in order.` },
    { id: 'merrow', label: S => (known('chancellor')(S) ? 'Ask Lanternford for somebody' : "Take Lady Ysolde's nephew"), hint: S => (known('chancellor')(S) ? 'They vote on everything there. They will vote on this, too.' : "He won't cost you anything. His aunt is the one you owe money to."),
      req: S => from(S, known('chancellor')(S) ? 'lanternford' : 'merrow'),
      effects: [{ rel: 14, house: 'merrow', if: unknown('chancellor') }, { debt: -60, if: unknown('chancellor'), why: 'A present from his aunt, because she is so pleased.' }, { rel: 14, house: 'lanternford', if: known('chancellor') }, { gold: 20, if: known('chancellor') }],
      hidden: [{ flag: 'merrow_clerk', if: unknown('chancellor') }, { flag: 'two_chancellors', if: known('chancellor') }], agenda: 'merrow',
      council: S => (known('chancellor')(S)
        ? { whisperer: ["They'll send us somebody good, {grace}. And they'll make it complicated.", "They'll never agree on anybody. We'll still be waiting in spring.", "They didn't agree. So they sent us both of them."] }
        : { whisperer: ["He'll be good with money, {grace}. And his aunt will know what's in our books.", "He'll be glad to get away from his aunt. He'll be yours in a month.", "He writes to her every Sunday, and it's always a long letter."] }),
      outcome: S => (known('chancellor')(S) ? `They send you the man who won the vote. They also send the man who lost it, by two votes, because it didn't seem fair. Each of them gets the chair every second day. Your books have never been checked so carefully.`
        : `He brings his own pens. He is quick and friendly, and after a week he knows where everything is. Every Sunday he writes a long letter home. Mara goes back down to the treasury, and takes her stool with her.`) },
    { id: 'self', label: 'Do the sums yourself', hint: 'It saves a salary, and it costs you your evenings.',
      effects: [{ gold: 35, why: 'The salary that you save.' }, { honor: 2, why: 'You could tell anybody where every penny went.' }, { lords: 2, why: 'You could tell anybody where every penny went.' }], hidden: [{ flag: 'own_sums' }],
      outcome: `You had forgotten that you were good at this. About midnight you notice that you are pushing your papers straight against the edge of the desk. You know who used to do that.` },
  ],
});
// he has had to do with you before: you hired his men, gave them land, or sent them away
const metCorwin = S => (flag(S, 'corwin_road') ? `, who guards your north road,` : flag(S, 'corwin_settled') ? `, whose men got land from you,` : flag(S, 'corwin_hired') ? `, whose men you have hired before,` : chose(S, 'corwin_offer') === 'road' ? `, whom you once sent away,` : ``);
decision({
  id: 'new_marshal', kind: 'story', title: 'Who will lead your army?', scene: 'field', speaker: 'petitioner', speakerName: 'Red Corwin, a captain for hire', order: 8, urgent: true,
  trigger: S => vacant(S, 'marshal'),
  text: S => (flag(S, 'corwin_hunted')
    ? `You need a new marshal, and nobody wants to be the next one. All the captains know what became of Red Corwin: you had him hunted down, for the sake of a few carts. His sword hangs in your hall, with the contract still tied to it. {marshal} has been giving the orders, and has asked you twice now, very politely, whose orders they are.`
    : `You need a new marshal. {marshal} is only standing in, and Red Corwin` + metCorwin(S) + ` would like the job. He is forty-nine, and fights for money. He has fought for eleven rulers, and nine of them paid him. "I won't tell you that I'm loyal, {grace}," he says. "You've had loyal." He puts a contract on the table, and smooths it out. "That says what I'll do for you. And it says when I stop."`),
  options: [
    { id: 'corwin', label: 'Give Corwin your army', hint: 'He stops when your money stops.', req: S => (flag(S, 'corwin_hunted') ? 'He is dead. You had him hunted down.' : null),
      effects: [{ gold: -40, scale: true }, { unit: 'sellswords', why: 'His own men come with him.' }, { lords: -5, why: "They won't take orders from a man who fights for money." }], hidden: [{ appoint: 'corwin', seat: 'marshal' }],
      council: { whisperer: ["Your soldiers will stay awake, {grace}. Your lords will be insulted.", "In a month he'll be gone, and the silver with him.", "He has been called many things. But he has never left before the date in the contract."],
        chancellor: ["He'll be worth it, {grace}. The lords won't say so.", "The lords won't mind. They like anybody who wins.", "They like to win. They don't like to be told how by a man without a coat of arms."] },
      outcome: `On his first night he walks along the wall, and finds three guards asleep. He doesn't shout. He takes their left boots. In the morning they have to ask him for their boots, in front of everybody.` },
    { id: 'dravane', label: S => (known('marshal')(S) ? 'Ask Hollin for a captain' : 'Ask the Queen for a captain'), hint: S => (known('marshal')(S) ? "The forest people don't like armies. But they may know somebody." : 'Seraphine has the best army in the land. She would know somebody good.'),
      req: S => from(S, known('marshal')(S) ? 'hollin' : 'dravane'),
      effects: [{ rel: 14, house: 'dravane', if: unknown('marshal') }, { unit: 'riders', if: unknown('marshal'), why: 'They came with her.' }, { rel: 14, house: 'hollin', if: known('marshal') }, { unit: 'rangers', if: known('marshal'), why: 'They came with her.' }],
      hidden: [{ flag: 'dravane_captain', if: unknown('marshal') }, { flag: 'hollin_captain', if: known('marshal') }], agenda: 'dravane',
      council: S => (known('marshal')(S)
        ? { whisperer: ["They'll send you somebody strange, {grace}. And your soldiers will learn from her.", "They won't send anybody. They want nothing to do with armies.", "They don't want a war. That's why they would like you to have a good army."] }
        : { whisperer: ["We'll have a very good captain. And the Queen will know how many soldiers we have.", "She'll be your captain, {grace}, and nobody else's, as long as you pay her.", "You pay her. But she grew up in the Queen's castle, and she writes home."] }),
      outcome: S => (known('marshal')(S) ? `She is sixty, and her bow is taller than she is. One night she leads your whole army into the woods, and comes home without them. By Thursday they are all back. Now you can't hear them when they walk.`
        : `She is excellent. Your army has never been drilled so well. Every Sunday she writes home to the Queen, and she makes no secret of it. It would be strange, she says, if she didn't.`) },
    { id: 'self', label: 'Lead them yourself', hint: 'You would have to stand in that yard every morning.',
      effects: [{ dread: 3, why: 'You give the orders now, and nobody else.' }, { lords: 4, why: 'They like a ruler who isn\'t afraid of mud.' }, { manpower: 1 }], hidden: [{ flag: 'own_host' }],
      outcome: `On the first morning you turn the whole line left when you meant right, and two hundred men march into the duck pond. Nobody laughs until you do. After that they would follow you anywhere. {marshal} sits in the marshal's chair at the council, and does the paperwork.` },
  ],
});
decision({
  id: 'new_whisperer', kind: 'story', title: 'The girl who brings your soup', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Tansy, a kitchen maid', order: 8, urgent: true,
  trigger: S => vacant(S, 'whisperer'),
  text: S => `You need a new spy. {whisperer} is standing in, and everybody knows it. ` + (flag(S, 'feast_door') === 'whisperer' && flag(S, 'doors_counted') && chose(S, 'feast_won') ? `A new girl brings your soup these days, and tonight she doesn't go away again.` : `Tonight the girl who brings your soup doesn't go away again.`) + ` She is called Tansy, and is seventeen. "There's a man coming tomorrow, {grace}, about the spy's job," she says. "He'll tell you that he's cheap. He's cheap because somebody else is paying him, too." She puts down the bowl, and doesn't spill a drop. "Nobody ever looks at who brings the soup."`,
  options: [
    { id: 'tansy', label: 'Give Tansy the job', hint: 'She is seventeen, and has been listening for four years.',
      effects: [{ commons: 4, why: 'One of their own sits at your table now.' }, { lords: -4, why: 'A kitchen maid sits at your table, and knows what they said at dinner.' }], hidden: [{ appoint: 'tansy', seat: 'whisperer' }],
      council: { marshal: ["She'll hear more than any man in a dark coat. Your lords won't like it.", "She's seventeen, {grace}. She'll be frightened in a week.", "She has carried hot soup past armed men every night since she was thirteen."],
        chancellor: ["The town will be proud of her. The lords will watch what they say at dinner.", "Nobody will even notice, {grace}.", "By the next morning they were talking about her in every inn."] },
      outcome: `She asks if she may go on bringing the soup. You tell her that she doesn't have to do that any more. "I do, {grace}," says Tansy. "That's how I hear everything." It takes you a moment.` },
    { id: 'sarn', label: 'Give the job to that man', hint: 'At least you would know who else is paying him.', req: S => from(S, known('whisperer')(S) ? 'merrow' : 'sarn'),
      effects: [{ rel: 12, house: 'sarn', if: unknown('whisperer') }, { keepers: 5, if: unknown('whisperer'), why: 'He prays with them every morning.' }, { rel: 12, house: 'merrow', if: known('whisperer') }, { lords: 3, if: known('whisperer'), why: 'He has good manners, and they know his family.' }],
      hidden: [{ flag: 'sarn_ears', if: unknown('whisperer') }, { flag: 'merrow_ears', if: known('whisperer') }], agenda: 'sarn',
      council: S => (known('whisperer')(S)
        ? { chancellor: ["He'll work for you, {grace}. And he'll sell the same thing again to Merrow.", "Once we pay him properly, he'll work for nobody else.", "He never said that he would. Lady Ysolde gets it for half the price."] }
        : { chancellor: ["He'll be very polite, {grace}. And Sarn will know whatever we know.", "Once we pay him properly, he'll work for nobody else.", "It isn't a question of money. He tells them because he believes that he should."] }),
      outcome: S => (known('whisperer')(S) ? `He is quick, and he can keep a secret, and he charges you by the word. You always know exactly what he has told Lady Ysolde of Merrow. It's on the bill, at half price.`
        : `He is polite and clever, and he prays a great deal. You always know exactly what he is going to tell the Luminary in Sarn. He asks you first how you would like him to put it.`) },
    { id: 'none', label: 'Leave the chair empty', hint: 'No more secrets, and no more spies.',
      effects: [{ honor: 4, why: 'Nobody listens at doors in this castle any more.' }, { gold: 20, why: 'Spies are expensive.' }], hidden: [{ flag: 'no_whisperer' }],
      council: { marshal: ["It'll be quiet, {grace}. And we'll hear about everything a week too late.", "We won't miss anything. Spies only tell you what you know already.", "We always used to know things two days before they happened. You only notice it now."] },
      outcome: `It's wonderfully quiet. You had never noticed how much of it was about what people had for supper. A few weeks go by. Then it strikes you that you have no idea what is going on.` },
  ],
});
const OTHERS = [
    { id: 'sarn', label: 'Ask Sarn for a priest', hint: 'Nobody knows more about magic fires than they do.', req: S => from(S, 'sarn'),
      effects: [{ rel: 14, house: 'sarn' }, { ember: 2, why: 'They make it burn higher.' }, { keepers: 4, why: 'They are proud that Sarn has come to them.' }], hidden: [{ flag: 'sarn_warden' }, { ash: 6 }], agenda: 'sarn',
      council: { whisperer: ["They'll make it burn higher, {grace}. They won't ask you first.", "It will be in the best of hands. They'll do just what you tell them.", "They don't think that a holy fire is any business of yours."],
        chancellor: ["It'll burn better than it ever did. And Sarn will have a key to your cellar.", "They'll be bored after a week, {grace}, and go home.", "They don't get bored. They write down every hour how high it burns."] },
      outcome: `Two of them come, in white, with their own cushions. By the evening the fire is burning a foot higher. "It was hungry," one of them tells you, as if you had a dog, and had forgotten to feed it.` },
    { id: 'self', label: 'Look after it yourself', hint: 'Your father went down to it every night.',
      effects: [{ keepers: -3, why: 'They think that this is work for a priest.' }, { honor: 3 }, { lords: -2, why: 'They have to go down to the cellar now if they want to see you.' }], hidden: [{ flag: 'own_fire' }],
      outcome: `You take a chair down there, and your letters. The fire settles. After a week or two you notice that you have been moving your chair, a little every evening, so that you never have your back to it.` },
];
// the same two ways out, when Brother Ansel is no longer there and you are asked a second time
const SECOND_TIME = [
    Object.assign({}, OTHERS[0], { hint: 'They have trained priests for it. Yours are afraid of the fire now.',
      council: { chancellor: ["They'll burn it higher than we ever did. And they'll write down everything they see.", "They'll be too proud to come. We should have asked them years ago.", "They had been waiting to be asked. Their bags were packed."] } }),
    Object.assign({}, OTHERS[1], { hint: 'Your father used to sit down there, too.' }),
];
decision({
  id: 'new_warden', kind: 'story', title: 'Who will look after the fire?', scene: 'hearth', speaker: 'petitioner', speakerName: 'Brother Ansel, the youngest priest', order: 28,
  trigger: S => vacant(S, 'warden') && !noAnsel(S),
  text: `You need somebody to look after your magic fire. For now Brother Ansel, the youngest priest, goes down there every evening, with a rake, and a book about raking. He has already lost an eyebrow. "I should tell you first that I don't think I'm holy," he says. "I've checked. But somebody has to be there, {grace}. It doesn't like to be left alone. It gets a sort of look."`,
  options: [
    { id: 'ansel', label: 'Give him the keys', hint: "He is afraid of it. Perhaps that's a good thing.",
      effects: [{ keepers: 4, why: 'He is young and honest, and they all like him.' }, { honor: 2, why: 'You gave it to somebody who doesn\'t think that he deserves it.' }], hidden: [{ appoint: 'ansel', seat: 'warden' }],
      council: { chancellor: ["The priests will like it, {grace}. He's one of their own.", "The priests will say that he's far too young.", "He had asked every one of them for advice first. He had it all in a list."] },
      outcome: `He carries the keys down in both hands. On your way up the stairs you can hear him reading to the fire, in a very strict voice, from a history of drains.` },
  ].concat(OTHERS),
});
decision({
  id: 'porter_rake', kind: 'story', title: 'The night porter tends the fire', scene: 'hearth', speaker: 'petitioner', speakerName: 'The night porter', order: 28,
  trigger: S => vacant(S, 'warden') && noAnsel(S) && !flag(S, 'sarn_warden') && !flag(S, 'own_fire'),
  text: `Since Brother Ansel died, the night porter has been raking your magic fire, because somebody has to. He is wearing the coat that Ansel gave him that night. It doesn't meet in the middle. He has Ansel's book about raking, too, and he can't read it. "He told me that it doesn't like to be left alone, {grace}," says the porter. "It gets a sort of look, he said. I've seen it now."`,
  options: [
    { id: 'porter', label: 'Give him the rake', hint: 'He is up all night anyway.',
      effects: [{ keepers: 3, why: 'At least somebody is there again.' }, { commons: 3, why: 'He is one of them, and his mother tells everybody about it.' }], hidden: [{ flag: 'porter_rake' }],
      outcome: `Somebody has taught him the first page. When you walk past, you can hear him reading it to the fire, the same page every night, with his finger under the words. It burns low, and very quietly.` },
  ].concat(SECOND_TIME),
});

// ------------------------------------------------------------------- the last evening
wall({ who: 'The other cell', when: S => flag(S, 'judged') === 'cell' && is('chancellor')(S), text: 'Osric has sent up a note from his cell. The wall is thirteen buckets short, and he is sorry to mention it.' });
wall({ who: 'The other cell', when: S => flag(S, 'judged') === 'cell' && is('marshal')(S), text: 'Somebody has let Sir Brannoch out of his cell. He is on the east stairs, helping people with their straps.' });
wall({ who: 'The other cell', when: S => flag(S, 'judged') === 'cell' && is('whisperer')(S), text: "Ilse's cell is open, and it's empty. Every soldier on the wall has found a hot stone in his pocket." });
wall({ who: 'Wenna Hale', when: S => is('marshal')(S) && flag(S, 'judged') === 'patron', text: "Wenna, Sir Brannoch's daughter, rode in at noon with sixty riders. She says that her father taught her the way." });
wall({ who: 'Quince', when: S => !!flag(S, 'doors_counted') && flag(S, 'feast_door') === 'marshal' && !chose(S, 'feast_won'), text: 'Quince, the boy whose helmet was too big, is on the north gate. It fits him now.' });
wall({ who: 'The hired man', when: S => !!flag(S, 'doors_counted') && flag(S, 'feast_door') === 'chancellor' && !chose(S, 'feast_won'), text: "The hired guard from the north door has come back. It's Walter, he says. He thought you'd want it for the list." });
wall({ who: 'Tansy', when: S => who(S, 'whisperer') === 'tansy', text: 'Tansy is going along the wall with the soup. She has a word with every tenth man, and then comes to you.' });
wall({ who: 'Mara Quill', when: S => who(S, 'chancellor') === 'mara', text: "Mara Quill has counted them, out there. She started to laugh, and couldn't stop, and somebody had to take her inside." });
wall({ who: 'Red Corwin', when: S => who(S, 'marshal') === 'corwin', text: "Red Corwin's contract ran out at noon. He read it, put it back in his pocket, and went on carrying stones." });
wall({ who: 'The north wall', when: S => ['c', 'm', 'w', 't'].some(k => flag(S, 'wronged_' + k) === 'block') && !flag(S, 'righted') && !flag(S, 'righted_quietly'), text: 'Nobody will stand in the corner by the north wall. There is a grave there, and it has no name on it.' });
wall({ who: 'Osric', when: S => sits(S, 'chancellor', 'osric') && !!flag(S, 'said_sorry'), text: 'Osric has a helmet on over his spectacles. He is counting arrows into bundles of twenty, and pushing the ends straight.' });
