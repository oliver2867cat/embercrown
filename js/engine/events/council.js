// The council: who did it, the accusation, the Feast, and what becomes of everyone at the table afterwards.
// Spoilers throughout. See docs/spec/story.md, section 4. The guilty seat is S.traitor.seat, from the seed.
import { on } from '../core.js';
import { decision, wall } from '../events.js';
import { home, flag, who, chose, seen, rel, status, owns } from '../data/storylib.js';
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

// ------------------------------------------------------------------- three explanations, one a season
// Each of them says the same thing in every reign. What the second option turns up is the only difference.
decision({
  id: 'osric_cup', kind: 'clue', title: 'The cup', scene: 'council', speaker: 'chancellor', order: 8,
  trigger: S => open(S) && S.t >= turn(S, 0) && S.t <= 9 && sits(S, 'chancellor', 'osric'),
  text: `You put your father's cup down on Osric's desk, among the columns, and say nothing. He squares it to the edge. "I found him," says Osric. "A little after midnight. I sat with him for two hours. And then I went up and washed it, {grace}. It was the only thing I could put right." He has ink on his chin.`,
  options: [
    { id: 'word', label: 'Take his word', hint: 'He has kept your family\'s books for thirty years.',
      effects: [{ loyalty: 6, seat: 'chancellor' }], hidden: [{ clue: 'osric_says' }],
      outcome: `He puts the cup in your hands, with the handle toward you. "He never let anybody," says Osric. "Twelve years. I stood there with the cloth, and I thought, he'll be so cross."` },
    { id: 'maid', label: 'Ask the maid', hint: 'She turned his bed down at eleven. Osric will hear of it.',
      effects: [{ loyalty: -4, seat: 'chancellor' }], hidden: [{ clue: 'osric_says' }, { clue: 'cup_wet', if: is('chancellor') }, { clue: 'cup_table', if: isnt('chancellor') }],
      outcome: S => (is('chancellor')(S)
        ? `"On its shelf, {grace}," says the maid. "Still wet. I remember thinking, he must be in a good mood, to let them wash it." That was at eleven. She heard the bell. She is sure about the bell.`
        : `"On the table by his chair, {grace}," says the maid. "Where he always left it, at eleven. I'd never have touched it. We all knew better than that." She starts to cry, and is cross with herself.`) },
    { id: 'why', label: 'You might have told me', hint: 'He has had more than a year.',
      effects: [{ loyalty: -3, seat: 'chancellor' }, { honor: 2 }], hidden: [{ clue: 'osric_says' }],
      outcome: `"I meant to," says Osric. "I drafted it." He opens a drawer, and there they are, a whole bundle, in order. The first one begins, "I regret to inform Your Grace". The last is only four words long.` },
  ],
});
decision({
  id: 'brannoch_page', kind: 'clue', title: 'The roster', scene: 'council', speaker: 'marshal', order: 8, long: true,
  trigger: S => open(S) && S.t >= turn(S, 1) && S.t <= 9 && sits(S, 'marshal', 'brannoch'),
  text: `You find Sir Brannoch in the tack room, and hold out the page. He reads it with the weight off his bad knee. "That's my hand," he says. "Your father's order. Every night for twelve years, the stair guard goes off an hour early. He asked me not to ask him why." He goes back to oiling a bridle. It is a small one. His daughter has been a ward at Drakespire since she was eight. "I never did ask," he says. "I wish I had."`,
  options: [
    { id: 'word', label: 'Take his word', hint: 'He carried your father off the wall at Eskarne.',
      effects: [{ loyalty: 6, seat: 'marshal' }], hidden: [{ clue: 'brannoch_says' }],
      outcome: `He nods. You have got as far as the door before he says, not turning round, "I'd have gone down there with him, you know. He only had to say."` },
    { id: 'book', label: 'Look at the other pages', hint: 'There are twelve years of them. He will notice they are gone.',
      effects: [{ loyalty: -4, seat: 'marshal' }], hidden: [{ clue: 'brannoch_says' }, { clue: 'page_one', if: is('marshal') }, { clue: 'page_all', if: isnt('marshal') }],
      outcome: S => (is('marshal')(S)
        ? `You sit up with the roster until the candle goes. Every night for twelve years the stair guard has stood his full hour, and signed for it. Every night but one.`
        : `You sit up with the roster until the candle goes. He is right. Every night for twelve years, an hour early, in Sir Brannoch's square hand. In the first month there is a small question mark beside it. After that there isn't.`) },
    { id: 'why', label: 'And you never wondered?', hint: 'Twelve years is a long time.',
      effects: [{ loyalty: -3, seat: 'marshal' }, { honor: 2 }], hidden: [{ clue: 'brannoch_says' }],
      outcome: `"Every night," says Sir Brannoch. "You think, he's the King, he'll have his reasons. And then one morning you're carrying him up the stairs." He holds out his arms a little, to show you. "He didn't weigh anything."` },
  ],
});
decision({
  id: 'ilse_key', kind: 'clue', title: 'The key', scene: 'council', speaker: 'whisperer', order: 8,
  trigger: S => open(S) && S.t >= turn(S, 2) && S.t <= 9 && sits(S, 'whisperer', 'ilse'),
  text: S => `Ilse has come without being sent for` + (flag(S, 'grate_swept') ? `` : `, which she never does`) + `. She puts a small key on your table. "He gave me that in the autumn," she says. "If anything happened, I was to go up and burn every paper in the room. So I did, {grace}. ` +
    (flag(S, 'grate_swept') ? `I swept the grate, once I heard you'd been in. One shouldn't read what one is burning. I read one line."` : `I'm told one shouldn't read what one is burning." She hasn't sat down. "I read one line."`),
  options: [
    { id: 'line', label: 'What did it say?', hint: 'She is waiting for you to ask.',
      effects: [{ loyalty: 5, seat: 'whisperer' }], hidden: [{ clue: 'ilse_says' }, { clue: 'one_line' }],
      outcome: `"'It has to be all of them, or it is no use,'" says Ilse. "I've turned it over a good deal. All of what, I'd like to know." She leaves the key with you.` },
    { id: 'smith', label: 'Show a locksmith the key', hint: 'She will have heard about it by supper.',
      effects: [{ loyalty: -4, seat: 'whisperer' }], hidden: [{ clue: 'ilse_says' }, { clue: 'key_wax', if: is('whisperer') }, { clue: 'key_second', if: isnt('whisperer') }],
      outcome: S => (is('whisperer')(S)
        ? `The locksmith turns it over. "That's not one of mine," he says. "I made the King the one key, and he had it on his belt when they brought him up. I took it off him myself. Somebody's cut this one from wax."`
        : `The locksmith knows it at once. "The second one," he says. "He came down for it himself, in the autumn, and stood there while I filed it. 'For W,' he said." He gives it back to you. "He asked after my chest."`) },
    { id: 'why', label: 'You never told me this', hint: 'She tells you what everybody had for supper.',
      effects: [{ loyalty: -3, seat: 'whisperer' }, { honor: 2 }], hidden: [{ clue: 'ilse_says' }],
      outcome: `"No," says Ilse. "I wasn't well. I couldn't sleep, and I didn't want my food. I thought I'd caught something." She thinks about it. "I asked a physician, in the end. He said that he thought I was ashamed."` },
  ],
});

// ------------------------------------------------------------------- somebody at the table talks
decision({
  id: 'talker', kind: 'clue', title: 'Somebody talks', scene: 'council', speaker: 'none', order: 6,
  trigger: S => open(S) && S.t === 8,
  setup: S => ({ seat: T(S) }),
  text: S => by(S, {
    chancellor: `At the spring fair a wool factor from Heron's Quay offers you a very fair price for eleven hundred and forty sacks of barley. You had not said that you had any to sell. That night you go down to the granary yourself, with a candle, and count. It takes until three in the morning. It is eleven hundred and forty.`,
    marshal: `A deserter from Drakespire, seventeen and starving, is telling you about the drilling. They have built a gate out there in a field. Just the gate. They run at it, in the dark. "You have to lift it on the left," he says, with his mouth full. "It sticks." That night you go down to your own postern. You lift it on the left.`,
    whisperer: `The Luminary has written from Dawnspire, six pages, very kind. He is praying for you. He says a great many rulers dream about the stairs in their first years, and that it passes. You have told nobody about the stairs. You said it once, out loud, in the middle of the night, to the dog.`,
  }),
  options: [
    { id: 'trap', label: 'Tell each a different lie', hint: 'Then wait, and see which of them comes home.',
      effects: [], hidden: [{ flag: 'trap_set' }, { clue: 'talk_c', if: is('chancellor') }, { clue: 'talk_m', if: is('marshal') }, { clue: 'talk_w', if: is('whisperer') }, { later: 'one_comes_back', in: 1 }],
      req: S => (sits(S, 'chancellor', 'osric') && sits(S, 'marshal', 'brannoch') && sits(S, 'whisperer', 'ilse') ? null : 'It would need all three of them.'),
      outcome: `You tell each of them, alone, that you have found another page. It's a lie. To Osric: he meant to sell the crown. To Sir Brannoch: he had another heir. To Ilse: he meant to marry again. Each of them takes your hand.` },
    { id: 'follow', label: 'Find out how', hint: 'It will take a season, and people who aren\'t your people.',
      effects: [{ gold: -25 }], hidden: [{ clue: 'talk_c', if: is('chancellor') }, { clue: 'talk_m', if: is('marshal') }, { clue: 'talk_w', if: is('whisperer') }, { later: 'how_it_got_out', in: 1 }],
      outcome: `You don't send anybody that you have ever sent before. You ask a clerk, and a groom, and your sister's old nurse. None of them asks you why. They look as if they had been wondering when you would.` },
    { id: 'quiet', label: 'Say less at supper', hint: 'They will notice that you have.',
      effects: [{ loyalty: -3, seat: 'all' }], hidden: [{ flag: 'said_less' }, { clue: 'talk_c', if: is('chancellor') }, { clue: 'talk_m', if: is('marshal') }, { clue: 'talk_w', if: is('whisperer') }],
      outcome: `You talk about the rain. After a month you have talked about the rain, every evening, with three people who loved your father. Two of them are beginning to look hurt.` },
  ],
});
// what the ruler can do once there is a name: say it, or use it
const NOW = {
  id: 'now', label: (S, c) => `Send for ${FIRST[c.seat]}`, hint: 'Tonight, in front of the others.',
  effects: [], hidden: [{ later: 'accuse', in: 0 }],
  outcome: `You send a page. Then you send another one after him, to say that there is no hurry, and then you call that one back.`,
};
const WAIT = {
  id: 'wait', label: 'Say nothing. Use it.', hint: 'Until the autumn, and the Feast. Let them think you blind.',
  effects: [{ honor: -2 }], hidden: [{ flag: 'fed_lies' }],
  outcome: S => by(S, {
    chancellor: `You begin to leave papers lying about, in a careless hand, with the wrong numbers on them. By midsummer the bank thinks half your guard has gone to the coast. Osric tidies the papers for you. He never says a word.`,
    marshal: `You have the postern taken down and rehung, one night when Sir Brannoch is out with the levy. It lifts on the right now. You oil it yourself. He asks you in the morning if you have hurt your hand.`,
    whisperer: `After that you tell the dog a great many things, at night, in a carrying voice. He is a good listener. You tell him which door you will sit by, at the Feast. You keep your hand flat on the wall while you say it.`,
  }),
};
decision({
  id: 'one_comes_back', kind: 'chain', title: 'The one that came back', scene: 'council', speaker: 'none', order: 2, urgent: true, cause: false,
  when: S => open(S),
  text: S => by(S, {
    chancellor: `A letter from Lady Ysolde, on beautiful paper. She was so distressed to hear that your father had thought of selling the crown. She only wishes that he had come to her first. She would have made him a fair offer. She still would.\nYou read it twice. He meant to sell the crown. That was the one that you had told to Osric.`,
    marshal: `A note from Queen Seraphine, four lines, in a clear hand. She hears that there is another heir. There was another heir in her case, too. She can recommend a stonemason who is quick, and asks no questions.\nYou read it twice. He had another heir. That was the one that you had told to Sir Brannoch.`,
    whisperer: `The pilgrims are home from Dawnspire, and full of the sermon. The Luminary preached on second marriages: an old king, a lonely one, and a deathbed promise he was about to break. There wasn't a dry eye.\nHe meant to marry again. That was the one that you had told to Ilse.`,
  }),
  options: [
    Object.assign({}, NOW, { effects: [{ lords: -3, done: true }], hidden: [{ clue: 'back_c', if: is('chancellor') }, { clue: 'back_m', if: is('marshal') }, { clue: 'back_w', if: is('whisperer') }].concat(NOW.hidden) }),
    Object.assign({}, WAIT, { effects: [{ lords: -3, done: true }, { honor: -2 }], hidden: [{ clue: 'back_c', if: is('chancellor') }, { clue: 'back_m', if: is('marshal') }, { clue: 'back_w', if: is('whisperer') }].concat(WAIT.hidden) }),
  ],
});
decision({
  id: 'how_it_got_out', kind: 'chain', title: 'How it got out', scene: 'council', speaker: 'none', order: 2, urgent: true, cause: false,
  when: S => open(S),
  text: S => by(S, {
    chancellor: `Mara Quill, a clerk, has come up from the exchequer trying not to laugh. Mistakes make her laugh. It is a sort of affliction. "It's Sundries," she says. "It's been added up wrong every month since the spring he died. Not badly, {grace}. Beautifully. By somebody with a little stroke across their sevens." She stops laughing. "Oh," says Mara Quill.`,
    marshal: `A letter for Sir Brannoch has come to you by mistake, with the seal gone. It is from his daughter Wenna, a ward at Drakespire since she was eight. She has learned to ride the tall grey. She is told that she will be home by the Feast.\nIn nine years your father asked for her four times. You have not asked at all.`,
    whisperer: `It is the dog who shows you. He scratches at the panel by your bed. Behind it there is a space, with a stool, a candle end, and a saucer of biscuit. The dog goes in, turns round twice, lies down, and waits for somebody. The candle smells of honey. That is temple wax.`,
  }),
  options: [
    Object.assign({}, NOW, { hidden: [{ clue: 'how_c', if: is('chancellor') }, { clue: 'how_m', if: is('marshal') }, { clue: 'how_w', if: is('whisperer') }].concat(NOW.hidden) }),
    Object.assign({}, WAIT, { hidden: [{ clue: 'how_c', if: is('chancellor') }, { clue: 'how_m', if: is('marshal') }, { clue: 'how_w', if: is('whisperer') }].concat(WAIT.hidden) }),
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
    text: `Osric writes every week to an old friend at Heron's Quay, about a game of chess. {whisperer} has had the letters copied. They are dull. One wet evening you play the game through, on your father's board, with a candle. On the ninth move Osric's bishop goes somewhere that a bishop can't.`,
    again: `There is nothing new about Osric. A letter still goes to the Quay every week, and the bishop still goes wherever it likes. You could ask him about it. Or you could send somebody who plays.`,
    after: `There is nothing new about Osric. A letter still goes to the Quay every week.`,
    ask: `"I'm afraid I get muddled, at my age," says Osric, and laughs, and tidies your board for you. He has never been muddled in his life. The next letter to the Quay has no chess in it.`,
    go: `There is a counting house at that address, and a clerk with a chessboard on his desk. He is happy to show it to your man. He has never learned to play. It came with the job.`,
  },
  chancellor_good: {
    text: `Osric writes every week to an old friend at Heron's Quay, about a game of chess. {whisperer} has had the letters copied. You play it through one wet evening on your father's board. He has been losing since the spring. He could have had the man's queen on the ninth move. There is a note in the margin. He hadn't the heart.`,
    again: `There is nothing new about Osric. He has lost another game since you last looked. It must be taking some doing, by now.`,
    ask: `He goes pink. "He was so pleased with himself, you see," says Osric. "His wife had just died." He asks whether you would care to play, one evening. You find out that he is extremely good.`,
    go: `The friend is real. He is eighty-one, and has the board set up in the window where he can see it from bed. He would like Osric told that he knows perfectly well about the queen.`,
  },
  chancellor_lie: {
    text: `Ilse has found you a maid: Dorcas, of the linen room. She saw Osric on the Hearth stair that night, with something white in his hand, and has been too frightened to say so. "She's gone home to her mother, at Reedwick," says Ilse. "I thought it kinder." It is all there in her neat hand, with the date.`,
    again: `Ilse has looked again, as you asked. There is nothing new about Osric, only what the maid saw. "I could send to Reedwick for her," says Ilse. "I'd be sorry to. The mother isn't well."`,
    after: `Ilse has looked again, as you asked. There is nothing new about Osric, only what the maid saw.`,
    ask: `"Dorcas?" says Osric. "In the linen room? I pay the linen room, {grace}. I have never paid a Dorcas." He gets the book down, and shows you. He looks more puzzled than afraid.`,
    go: `There is a Reedwick, and it has a churchyard, and there is a Dorcas in it. She has been there four years. There is fresh rosemary on the stone, as if they had known that you would send.`,
  },
  marshal_bad: {
    text: `Sir Brannoch writes three times a month to his daughter, who has been a ward at Drakespire since she was eight. {whisperer} asked at the gate about the answers. There is one for every letter, under Queen Seraphine's own seal. The Thane of Hollin has a boy up there too. He hasn't had a line in two years.`,
    again: `There is nothing new about Sir Brannoch. Another letter has come down from Drakespire, with the Queen's own seal on it. He read it standing up in the yard, and then he read it again.`,
    ask: `"She's a good correspondent," says Sir Brannoch, and that is all he says. That evening he drills the levy until it is too dark to see them.`,
    go: `No one's child gets a letter out of Drakespire, your man says, unless the Queen has some use for the father. She reads them all first. She has been known to put the spelling right.`,
  },
  marshal_good: {
    text: `Sir Brannoch writes three times a month to his daughter, who has been a ward at Drakespire since she was eight. {whisperer} asked at the gate about the answers. There aren't any. He comes down himself each time to ask, and says that it doesn't matter, and gives the boy a penny.`,
    again: `There is nothing new about Sir Brannoch. He has been down to the gate again. The boy has taken to saying "not today, sir" before he gets there. He still gets his penny.`,
    ask: S => `"She'll be busy," says Sir Brannoch. "They keep them busy." ` + (flag(S, 'wenna') === 'seen' ? `He looks down at the front of his coat. "She says that I got fat," he tells you. You have never seen him so pleased about anything.`
      : chose(S, 'three_days') ? `You ask him how it was, at the gate. He thinks for some time about what to tell you. "It's a very well kept gate," says Sir Brannoch.`
        : `You have never asked him about her. He tells you her name, Wenna, and how tall she was. He holds his hand out flat to show you. She would be nearly twenty.`),
    go: `Your man asks, politely, at Drakespire. The letters are in a box in the steward's office, tied in bundles, all of them. The girl has been told that her father doesn't write.`,
  },
  // she has come home (three_days)
  marshal_home: {
    text: `Sir Brannoch doesn't write letters any more. {whisperer} asked why, and was shown. His daughter was sitting on the mounting block, eating an apple, and telling a groom what was wrong with his horse. On the night your father died he had been writing to her. It's dated. She keeps them all in a hatbox, in order.`,
    again: `There is nothing new about Sir Brannoch. He has been seen buying a hat. It was a small one, with a ribbon. He asked the woman in the shop if it was the sort of thing that people wore.`,
    ask: `"That night?" says Sir Brannoch. "I was writing to Wenna. I'd got as far as the weather." He goes red. "She says that they're all about the weather."`,
    go: `Your man is shown the hatbox. There are more than four hundred. The one from that night says that there has been a frost, and that he hopes she has a coat.`,
  },
  marshal_lie: {
    text: `Ilse has found you a groom: Perrin. He saddled Sir Brannoch's horse that night, an hour before midnight, and saw him take the Drakespire road with a dark lantern. "He was kicked in the spring, poor man," says Ilse. "He can't be asked now. I have it all written down." She has. It is dated, and signed with a cross.`,
    again: `Ilse has looked again, as you asked. There is nothing new about Sir Brannoch. But she has found you the groom's name in the stable book, to set your mind at rest. It's there, in an old hand: Perrin. There are oats down against it.`,
    ask: `"Perrin," says Sir Brannoch. He thinks about it properly. "I've known every groom in that yard for thirty years, {grace}. There was a Perrin. He was a horse."`,
    go: `Your man asks in the yard, and in the village, and at the shrine where they write down the dead. Nobody was kicked in the spring. They'd have remembered. There hasn't been anything to talk about since the roof.`,
  },
  whisperer_bad: {
    text: `You can't very well ask Ilse to look into Ilse. You ask the girl who brings your soup. "There's a house she pays for, on Tallow Row," says the girl. "I looked in the window. Nobody lives there. There's just a table and two chairs." She has another think. "And it's dusted."`,
    again: `There is nothing new about Ilse. The girl who brings your soup has been by Tallow Row on Tuesday, and on Thursday. "Still nobody," she says. "Still dusted." She thinks about it. "Somebody's brought a cushion."`,
    ask: `"I have a good many houses," says Ilse. "It's the first thing one does." She gives you a list. It is a perfectly good list, with rents. Tallow Row isn't on it.`,
    go: `The soup girl watches it for a month, from a doorway, with a tray. On the eleventh a man comes, stays an hour, and goes out by the back. When he took his hat off, he had a priest's haircut.`,
  },
  whisperer_good: {
    text: `You can't very well ask Ilse to look into Ilse. You ask the girl who brings your soup. "There's a house she pays for, on Tallow Row," says the girl. "There's an old man in it. He's her dad. He thinks she sells ribbon." She waits, to see if she has got you into trouble. "She takes him ribbon," she says.`,
    again: `There is nothing new about Ilse. "Her dad's had a cold," says the girl who brings your soup. "She took him some soup." She looks at you, to see whether that was stealing. "It was yours," she says.`,
    ask: `It is the only time you have ever seen her blush. "He worries," says Ilse. She shuts the door before she says the rest. "If he ever asks you, {grace}, trade is very good."`,
    go: `You go yourself, in a plain cloak. He makes you a cup of something, and shows you the ribbon. He has kept all of it. She was always such a truthful little girl, he tells you.`,
  },
  warden: {
    text: `{whisperer} has spent an evening with {warden}, on your instructions, and looks worn out. "I was told about the fire," says {whisperer}. "Then I was told about the fire again. That night there was a bad chest, and hot wine, and bed by nine, and three people had to step over the snoring. I've spoken to all three."`,
    again: `{whisperer} has spent another evening with {warden}, and this time took a cushion. "I was told about the fire," says {whisperer}. "Twice." There is nothing new, except that you've been sent a pie.`,
    ask: `"Me?" says {warden}, delighted. "Oh, well done. I'd have started with me." You are given a list of everyone else you ought to try. It includes the dog.`,
    go: `There is nothing to look for, and it takes a fortnight not to find it. Everyone that your man talks to gives him something to eat.`,
  },
  // those who took a chair later
  chancellor_new: {
    text: `{whisperer} has looked into Mara Quill. On the night your father died she was in the exchequer, by herself, laughing. Two people heard her through the wall, and one of them went to see if she was ill. "It was a bridge," says {whisperer}. "Your grandfather paid for it three times. There's no bridge."`,
    again: `There is nothing new about Mara. But she has found the bill for the opening of the bridge, with a band. {whisperer} had to wait until she could speak.`,
    ask: `"That night? I was on the bridge," says Mara. She hears what she has said, and has to sit down. It is some time before anybody gets any work out of her.`,
    go: `Your man finds the place. There's a ford, and an old woman who takes people over it on her back for a farthing. She remembers the men who came to build the bridge. They had a very nice lunch.`,
  },
  marshal_new: {
    text: `{whisperer} has looked into Red Corwin. On the night your father died he was two days' ride away, losing at dice, and he signed for what he lost. "Here it is," says {whisperer}. It is a contract, with the date on it, and two witnesses, and a clause about what happens if anybody turns the table over.`,
    again: `There is nothing new about Red Corwin. He had left his papers out on the table for {whisperer} to go through, with a chair pulled up, and a candle.`,
    ask: `"Good," says Corwin. "I'd have looked into me before I gave me the chair." He gets out your own contract with him, finds the line, and shows you that you were entitled to.`,
    go: `The inn is there, and so is the table. It has been mended. The landlord asks your man, rather carefully, whether he has come from the one who turned it over.`,
  },
  whisperer_new: {
    text: `You can't very well ask Tansy to look into Tansy. You ask the cook. "That night?" says the cook. "She was in here till morning, with her arm in a bucket, for the burn. She'd let go of the pan, but never of the soup." The cook thinks that this is all you need to know, and goes back to the stove.`,
    again: `There is nothing new about Tansy. "You asked me that before," says the cook. "She said that you'd ask me again." There's a plate ready for you under a cloth, so that you needn't have come down for nothing.`,
    ask: `"I'd have wondered why, if you hadn't," says Tansy. She tells you what you said to the cook, and what the cook said to you, and what you had on.`,
    go: `Your man watches Tansy for a whole day, and reports to you that evening, rather stiffly. She brought him a bowl of soup at noon. She asked whether he wouldn't see better from the other window.`,
  },
  warden_new: {
    text: `{whisperer} has looked into Brother Ansel. "He was in the archive that night," says {whisperer}. "He can prove it. He had written down what he read, and when. Then he had written down that your father was dead, and that he had cried, and for how long." {whisperer} thinks about this. "Eleven minutes," says {whisperer}.`,
    again: `There is nothing new about Brother Ansel. He has sent {whisperer} back with a second page, which he'd forgotten. It is only what he had for supper, but he felt that you ought to have all of it.`,
    ask: `"Oh, yes, you ought to," says Ansel. "I had wondered about me, too." He has made a list of everywhere else that he might have been. He has crossed them all out, one by one, with the reasons.`,
    go: `Your man is shown the page. The ink has run, in one place. The next line, an hour later, is about drains.`,
  },
};
// a third look: what is left to do about it, and not what has been said
const still = (S, c, k, gone) => (k === 'warden' ? `{whisperer} asks you, politely, not to be sent to {warden} again.`
  : k === 'whisperer_new' ? (gone ? `"There's nothing else to look at," says the cook. "You'd have to ask her."` : `"Somebody ought to watch her for a day," says the cook. "I can't. I've got a stove."`)
  : c.seat === 'whisperer' ? (gone ? `"There's nothing else to look at," says the girl who brings your soup. "You'd have to ask her."` : `"Somebody ought to go there and watch," says the girl who brings your soup. "I can't. I've got the soup."`)
  : gone ? `There is nothing new about {${c.seat}}. Everything that can be looked at has been looked at. There is only one person left to ask.` : `There is nothing new about {${c.seat}}. {whisperer} has gone as far as one can go without leaving the house. Somebody would have to be sent.`);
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
on('inquiry', (S, b) => { const L = lookedAt(S, b); b.n = L.n; b.done = L.n >= LOOKS || (L.asked && L.gone); });
decision({
  id: 'inquiry', kind: 'chain', title: (S, c) => (lookedAt(S, c).n ? 'Nothing new' : 'What was found out'), scene: 'council', speaker: 'none', fired: 'engine', order: 9,
  when: S => open(S),
  text: (S, c) => { const L = lookedAt(S, c), I = INQ[L.k]; return !L.n ? I.text : L.n === 1 ? ((L.asked || L.gone) && I.after) || I.again : still(S, c, L.k, L.gone); },
  options: [
    { id: 'note', label: (S, c) => (nothing(S, c) ? 'Leave it there' : 'Write it down'), hint: (S, c) => (nothing(S, c) ? 'There is nothing to write down.' : 'It may mean nothing.'), effects: [], hidden: note.concat(mark()),
      outcome: (S, c) => (nothing(S, c) ? `You leave it there. Somebody in this house has to be the first to leave something alone.` : `You put it in the ledger with the others. You read them all through, from the top. You have started to know them by heart.`) },
    { id: 'ask', label: (S, c) => `Ask ${pr(S, c.seat)[1]} to ${pr(S, c.seat)[2]} face`, hint: (S, c) => `${Cap(pr(S, c.seat)[0])} will know that you have been looking.`,
      req: (S, c) => (lookedAt(S, c).asked ? `You have asked ${pr(S, c.seat)[1]} already.` : null),
      effects: [{ loyalty: -5, seat: 'ctx' }], hidden: note.concat(mark(), mark('_asked'), more('_ask', ['chancellor_lie', 'marshal_lie'])),
      outcome: (S, c) => told(S, c, 'ask') },
    { id: 'go', label: 'Send someone to look', hint: 'One of your own, this time.',
      req: (S, c) => (lookedAt(S, c).gone ? 'Somebody has been already.' : null),
      effects: [{ gold: -20 }], hidden: note.concat(mark(), mark('_gone'), more('_go', Object.keys(CLUE))),
      outcome: (S, c) => told(S, c, 'go') },
  ],
});

// ------------------------------------------------------------------- the accusation (ctx.seat: the one accused)
decision({
  id: 'accuse', kind: 'chain', title: 'Say the name', scene: 'council', speaker: 'none', urgent: true, fired: 'engine', order: 0,
  text: (S, c) => `${chose(S, 'accuse') ? `You have sent the pages out and shut the door again. This time nobody looks surprised. Somebody has built the fire up beforehand, so that there would be nothing to get up for.` : `You have sent the pages out and shut the door. The fire wants making up, and nobody gets up to do it. You had a whole sentence ready, to lead up to this, about the chapel roof.`} But you have already turned round, and are looking at {${c.seat}}.` +
    (sits(S, c.seat, ID[c.seat]) ? {
      chancellor: ` He has taken off his spectacles to clean them, and doesn't put them on again.`,
      marshal: ` He has got up. He always gets up, if you look at him.`,
      whisperer: ` She has stopped humming.`,
      warden: ` She smiles at you, and moves her chair over, to make room by the fire.`,
    }[c.seat] : ``),
  options: [
    { id: 'say', label: 'Say it', hint: 'You will not be able to take it back.',
      effects: [], hidden: [{ flag: 'accused_right', if: right }, { do: 'expose', if: right }, { later: 'one_question', in: 0, if: right }, { later: 'taken_wrong', in: 0, if: wrong }],
      outcome: `It takes four words. In the quiet afterwards you can hear the clock in the next room. "Oh, no," says {warden}, as you might about a dropped plate.` },
    { id: 'alone', label: 'Clear the room first', more: false, hint: (S, c) => `If you are right, you will have warned ${pr(S, c.seat)[1]}.`,
      effects: [{ loyalty: -8, seat: 'ctx' }],
      hidden: [{ flag: 'traitor_warned', if: right }, { later: 'warm_milk', in: 1, if: right }, { clue: 'clear_c', if: (S, c) => wrong(S, c) && c.seat === 'chancellor' }, { clue: 'clear_m', if: (S, c) => wrong(S, c) && c.seat === 'marshal' }, { clue: 'clear_w', if: (S, c) => wrong(S, c) && c.seat === 'whisperer' }],
      outcome: (S, c) => (right(S, c) ? {
        chancellor: `He listens with his head on one side. "I see," says Osric. "And have you told anybody else?" It is a perfectly kind question. You lie awake with it all night.`,
        marshal: `Sir Brannoch hears you out, standing. "You'd want to be sure, before you said that to a man," he says. "I'd be very sure." Then he asks if he may go. He has to see to the gate.`,
        whisperer: `Ilse thinks it over. "I'd have said the same, in your place," she says. "I'd have said it sooner." On her way out she straightens your collar, and you let her.`,
      } : {
        chancellor: `He does not deny it. He turns his pockets out on your table: a pencil, string, a heel of cheese, a child's tooth in a twist of paper. "Yours," says Osric. "I was to keep it safe. I don't know what else to show you."`,
        marshal: `He unbuckles his sword and puts it on the table. "I was asleep in the next room," says Sir Brannoch. "I heard nothing. I've gone over it every night since. If that's what you mean, then yes."`,
        whisperer: `"No," says Ilse, and sits down. You have never seen her sit. "But I was supposed to know. It's all I'm for, {grace}. I know what everybody had for supper. I didn't know that."`,
        warden: `"I was in bed," says {warden}. "With a poultice." And then, when you don't smile: "Oh, my dear. Is it as bad as that?"`,
      })[c.seat] },
    { id: 'no', label: 'Ask about the chapel roof', hint: 'Nobody will be taken in.',
      effects: [{ loyalty: -3, seat: 'all' }], hidden: [],
      outcome: `They tell you about the roof. It takes twenty minutes. It is much the best report on a roof that you have ever been given.` },
  ],
});
decision({
  id: 'taken_wrong', kind: 'chain', title: 'Four words', scene: 'council', speaker: 'none', urgent: true, order: 0,
  text: (S, c) => ({
    chancellor: `You wait for Osric to say something. He is looking at you the way he did when you were six, and had got the sum wrong, and he didn't like to tell you. "Oh, my dear," says Osric. Two guards have come in. They have known him all their lives. One of them is holding his coat for him.`,
    marshal: `Sir Brannoch gets up, which takes him a moment, and unbuckles his sword, and looks about for somewhere to put it. "I'd have given you that if you'd asked," he says. He isn't angry. You had been ready for angry. He goes and stands between the guards by himself, and has to tell them which way to turn.`,
    whisperer: `"No," says Ilse, as if she were correcting a date. Then you see her understand that it makes no difference. She stands up. "I'd have the soup checked, {grace}," she says. "When I'm gone. I do usually check the soup."`,
    warden: `{warden} laughs. Then {warden} stops, and looks round at the others, and sees that nobody else has started. "I'm the one who found your milk teeth," says {warden}. "I'm the one who told you about the dog." The guards have come in. They don't know where to look.`,
  })[c.seat] || `Nobody speaks. The guards have come in. They don't know where to look.`,
  options: [
    { id: 'cell', label: 'A cell, for now', hint: 'You are not sure.',
      effects: [{ lords: -5 }, { honor: -4 }, { do: 'seat_falls', seat: 'ctx', fate: 'jailed' }],
      hidden: [{ flag: 'wronged_c', v: 'cell', if: (S, c) => c.seat === 'chancellor' }, { flag: 'wronged_m', v: 'cell', if: (S, c) => c.seat === 'marshal' }, { flag: 'wronged_w', v: 'cell', if: (S, c) => c.seat === 'whisperer' }, { flag: 'wronged_t', v: 'cell', if: (S, c) => c.seat === 'warden' }],
      outcome: (S, c) => ({
        chancellor: `He asks for his ledgers, and you have them sent down. At the end of the week they come up again, finished, with a note about the price of oats.`,
        marshal: `The gaoler says that he is no trouble. He has mended the cell door. It used to stick.`,
        whisperer: `She doesn't ask for anything. After a week the gaoler comes up, twisting his hat. Did you know that his wife was ill? He hadn't known. She thought that somebody should tell him.`,
      })[c.seat] || `The gaoler gives up his own chair. Within a week there is a cushion on it.` },
    { id: 'road', label: 'The road, tonight', hint: 'Out of your sight, and out of your reach.',
      effects: [{ lords: -4 }, { honor: -5 }, { commons: -3 }, { do: 'seat_falls', seat: 'ctx', fate: 'exiled' }],
      hidden: [{ flag: 'wronged_c', v: 'road', if: (S, c) => c.seat === 'chancellor' }, { flag: 'wronged_m', v: 'road', if: (S, c) => c.seat === 'marshal' }, { flag: 'wronged_w', v: 'road', if: (S, c) => c.seat === 'whisperer' }, { flag: 'wronged_t', v: 'road', if: (S, c) => c.seat === 'warden' }],
      outcome: (S, c) => ({
        chancellor: `He leaves his keys on the table, with a label tied to every one. It is a long walk to anywhere, for a man of sixty-three. It is not until morning that anyone notices he went in his indoor shoes.`,
        marshal: `He goes out by the main gate, at noon, on his own horse, because he won't be seen to use the other one. A good many of your men are standing along the wall. Nobody gave the order for that.`,
        whisperer: `By the time that anyone thinks to watch her go, she has gone. There is a paper on your pillow: everybody in the palace that you can trust. It is quite a short list. It is in alphabetical order.`,
      })[c.seat] || `There is a hot brick, a shawl, and most of the kitchen standing at the gate.` },
    { id: 'block', label: 'The block', hint: 'The lords want to see that you can.',
      effects: [{ dread: 8 }, { honor: -8 }, { commons: -7 }, { do: 'seat_falls', seat: 'ctx', fate: 'dead' }],
      hidden: [{ flag: 'wronged_c', v: 'block', if: (S, c) => c.seat === 'chancellor' }, { flag: 'wronged_m', v: 'block', if: (S, c) => c.seat === 'marshal' }, { flag: 'wronged_w', v: 'block', if: (S, c) => c.seat === 'whisperer' }, { flag: 'wronged_t', v: 'block', if: (S, c) => c.seat === 'warden' }],
      outcome: (S, c) => ({
        chancellor: `He tips the headsman, because one does. He has counted it out beforehand, and put it in an envelope, and written the man's name on it. It is spelled correctly. Nobody ever had.`,
        marshal: `He asks if it could be done in the practice yard, with the recruits there. He would like them to see that it isn't anything to be frightened of.`,
        whisperer: `She asks whether the window on the stair might be opened, so that somebody on Tallow Row can hear the bell and think that it is for a wedding.`,
      })[c.seat] || `Half the town comes, and stands with its back to you.` },
    { id: 'sit', label: 'No. Sit down.', hint: 'In front of everybody.',
      effects: [{ lords: -7 }, { honor: -3 }, { loyalty: -20, seat: 'ctx' }], hidden: [],
      outcome: (S, c) => `The guards go out again. {${c.seat}} sits. The minutes of the last meeting are passed round, and everyone reads them with great attention. Nobody mentions it, that night or ever, and it is there at every meal.` },
  ],
});
// warned, and still at your table: the season after, each of them looks after you
decision({
  id: 'warm_milk', kind: 'chain', title: 'Looking after you', scene: 'window', speaker: S => T(S), order: 1, urgent: true, cause: false,
  when: S => open(S) && S.t <= 9 && sits(S, T(S), ID[T(S)]),
  setup: S => ({ seat: T(S) }),
  text: S => by(S, {
    chancellor: `At ten o'clock there is a knock. It is Osric, in his dressing gown, with a tray. Hot milk, and cloves. "You haven't been sleeping," he says. "I thought, what was it we used to do?" He has brought it up all those stairs himself. He puts it by your hand, and squares it to the edge. He would like to wait for the cup.`,
    marshal: `You open your door in the night, and Sir Brannoch is lying across it, on a camp bed, in his boots. "Thought I'd see that nobody gets at you," he says. He has sent your two guards to bed. He is between you and the stairs. He gets up, which takes him a moment, and lifts the lantern. "Couldn't sleep?" he says.`,
    whisperer: `There is a note on your pillow, in a small neat hand. "You talk in your sleep, {grace}. Last night you said my name. I thought that you would sooner hear it from me." You had locked the door yourself. It is still locked. The key is on the inside. The dog is asleep on the floor, and there are crumbs.`,
  }),
  options: [
    { id: 'guard', label: 'Shout for the guard', hint: 'You have it now. You don\'t need a ledger.',
      effects: [{ dread: 3 }], hidden: [{ flag: 'accused_right' }, { do: 'expose' }, { later: 'one_question', in: 0 }],
      outcome: S => by(S, {
        chancellor: `"Drink it, then," you say, when they have come in. "I'd rather not, {grace}," says Osric. "I have to be up in the morning." He is holding out his wrists before anybody has asked for them.`,
        marshal: `It is very loud, on a stair. He doesn't reach for anything. "There," says Sir Brannoch, when you can hear them running. "That's quicker than they were last week." He gives the first man his sword, hilt first.`,
        whisperer: `They find her inside the wall, a yard from your head. She is sitting on a stool, with a candle, and some knitting. "I did wonder when you'd look," says Ilse, and puts a needle through the wool to keep her place.`,
      }) },
    { id: 'night', label: 'Say good night', hint: 'Give nothing away. Keep what you have seen.',
      effects: [], hidden: [{ clue: 'warm_c', if: is('chancellor') }, { clue: 'warm_m', if: is('marshal') }, { clue: 'warm_w', if: is('whisperer') }],
      outcome: S => by(S, {
        chancellor: `You'll have it in a minute, you say. He waits. You say it again. When he's gone you pour it into the window box, over the pansies. "Did you sleep?" says Osric, in the morning. By the end of the week there aren't any pansies.`,
        marshal: `You only wanted some air, you say. You lie there until it is light, listening to him breathe, on the other side of two inches of oak. In the morning he has folded all the blankets. He slept like a top, he says.`,
        whisperer: `You write "Thank you" underneath, and leave it on the pillow. You have the bed moved into the middle of the room, and sit up in it, with your back to nothing. In the morning the note has gone, and so has the biscuit.`,
      }) },
    { id: 'stay', label: S => by(S, { chancellor: 'Ask him to sit down', marshal: 'Ask him in', whisperer: 'Ask her to come out' }), hint: 'You used to be fond of each other.',
      effects: [{ loyalty: 6, seat: 'ctx' }], hidden: [{ flag: 'sat_up_with' }],
      outcome: S => by(S, {
        chancellor: `You talk about the biscuits. He laughs until he has to wipe his eyes. Then he picks up the tray, with the milk still on it, and takes it away. You hear it go over, on the stair. You hear him fetch a cloth.`,
        marshal: `You talk about the pony. "You got straight back on," he says. It is still dark when he picks up the bed, and carries it down again by himself. "I expect that you'll be all right," says Sir Brannoch, to the stairs.`,
        whisperer: `"Come out, then, and have some supper," you say to the wall. The dog sits up. Then a panel moves. She eats bread and cheese on the end of your bed, with her shoes off. Neither of you says one word about it.`,
      }) },
  ],
});

// ------------------------------------------------------------------- the Feast of Embers
// the chair at your right hand (feast_seat in story_act1.js), and the doors (feast_door)
const guest = S => flag(S, 'feast_seat');
const GUEST_PR = { dravane: 'her', merrow: 'her', sarn: 'his', hollin: 'his' };
decision({
  id: 'feast_table', alone: true, kind: 'story', title: 'At your right hand', scene: 'feast', speaker: S => guest(S) || 'hollin', order: -1, urgent: true, first: true, long: true,
  trigger: S => S.t >= 10 && S.t <= 11 && !!S.traitor && !S.traitor.struck && !!GUEST_PR[guest(S)] && !!status(S, guest(S)) && status(S, guest(S)) !== 'war',
  setup: S => ({ h: guest(S) }),
  text: S => ({
    dravane: `Queen Seraphine of Dravane has asked for the window behind her to be left open, and the whole of it is one yellow eye. "He won't bite," she says. "He may lean." She looks down your table as other people look at a map. "Merrow counts your spoons. Sarn blesses them. Rowan of Hollin hasn't taken his coat off, because he thinks that the fires are looking at him." She helps herself to something from your plate. "Which of us are you afraid of?"`,
    merrow: `Lady Ysolde of Merrow is small, and grey, and has brought her own cup. She hasn't touched her soup. She keeps looking at the floor. "It's warm," she says. "The stone." You tell her that it always is. "All the way through? In the winter, too?" In the winter, too. You can see her going over the house in her head, room by room, with a pencil. "Do you know," says Lady Ysolde, "what it costs you to run?"`,
    sarn: `The Luminary of Sarn is seventy, and thin, and has a cold. He has healed half the people at your table, and they keep getting up to show him: a hand, a knee, a little girl who can talk now, and does. He remembers every name. "Your father never asked me to," he says to you, while she is telling him about her hens. "Not once, in twelve years. I used to wonder what I had done."`,
    hollin: `Thane Rowan of Hollin has moved his chair twice, to get farther from the fire. He hasn't taken his coat off. He has brought his own loaf, in a cloth. He breaks it, and gives you the bigger half, and watches to see if you'll eat it. "Your father came up to us every spring," he says. He always speaks as if there were somebody asleep in the next room. "He never told you what for?"`,
  }[guest(S)] || `The chair at your right hand is empty. A place has been laid there all the same.`),
  options: [
    { id: 'father', label: 'Ask about your father', hint: 'You may not get another chance.',
      effects: [{ honor: 2 }], hidden: [{ clue: 'table_m', if: S => guest(S) === 'dravane' }, { clue: 'table_c', if: S => guest(S) === 'merrow' }, { clue: 'table_w', if: S => guest(S) === 'sarn' }, { flag: 'rowan_asked', if: S => guest(S) === 'hollin' }],
      outcome: S => ({
        dravane: `"He wrote to me four times," says the Queen. "Always the same letter. He wanted Sir Brannoch's girl sent home. Wenna. She rides very well." She turns her cup round. "He never once offered me anything for her. I thought that was rather sweet."`,
        merrow: `"He came to see me, that last autumn," says Lady Ysolde. "He wanted to know what would happen to the loan if your fire went out. It would fall due, I said. All of it, that day. He'd brought me some apples."`,
        sarn: `"He came all the way to Dawnspire, that last autumn, to ask me one question," says the Luminary. "Could it be done with less? I told him that it couldn't." He blows his nose. "I believe he'd hoped that I would be surprised."`,
        hollin: `"He cut wood," says Thane Rowan. "Ten days, every spring. He was no good at it. Then he'd sit with us, on the benches, where it's crowded, and go home." He folds up the cloth. "Come up yourself. I'd sooner show you than tell you."`,
      }[guest(S)] || `Nobody answers.`) },
    { id: 'doors', label: 'Look to the doors', hint: 'You have been counting them since the soup.',
      effects: [{ dread: 2 }], hidden: [{ flag: 'doors_counted' }],
      outcome: S => ({
        marshal: `Eleven. The soldier on the north one has a helmet that is too big for him. You ask him his name. It's Quince, {grace}, and he's fifteen. He stands up so straight, after that, that the helmet falls over his eyes.`,
        chancellor: `Eleven. There is a hired man on each, in a nice clean tunic. You ask the one at the north door what his name is. "Which would you like?" he says. He isn't being rude. He had thought that there might be a list.`,
        whisperer: `Eleven. Beside the north one there is a girl with a tureen. You raise your eyebrows at her. She looks down at the tureen, and up at you, and shakes her head a very little, trying not to laugh. She really is only the soup.`,
        own: `Eleven. Cook has the north one, and with her is Jem, the groom. He has a pitchfork with a clean napkin tied round it, because she told him to look nice. He sees you counting. He gives you a wave.`,
      }[flag(S, 'feast_door')] || `Eleven. There is somebody on every one of them, and you don't know their names.`) },
    { id: 'cup', label: S => `Fill ${GUEST_PR[guest(S)] || 'the'} cup`, hint: 'It is your house. It is what a host does.',
      effects: [{ rel: 7, house: 'ctx' }], hidden: [{ flag: 'guest_friend' }],
      outcome: S => ({
        dravane: `She watches you do it. "People generally find somebody to taste it first," says the Queen. She drinks it straight off, and turns the cup over to show you. Behind her the eye closes, slowly, like a shop.`,
        merrow: `She puts her hand over it when it is half full. "I never take more than I can see the bottom of," says Lady Ysolde. Then she takes the hand away again, and lets you go on.`,
        sarn: `He takes it in both hands. They are as thin as paper. "Your mother used to pour like that," says the Luminary. "As if there'd always be more. I had the horses put to, when I heard. He wrote to say I wasn't to come."`,
        hollin: `Water, he says, if it's all the same. You pour it yourself. He smells it. Then he picks up his chair and moves it back again, nearer to you, and nearer to the fire. You can see what it costs him.`,
      }[guest(S)] || `Nobody drinks it.`) },
  ],
});
decision({
  id: 'feast_toast', kind: 'story', title: 'The Feast of Embers', scene: 'feast', speaker: 'none', order: 0, urgent: true, first: true,
  trigger: S => S.t >= 10 && S.t <= 11 && !!S.traitor && !S.traitor.struck,
  text: `Two hundred people, nine kinds of pie, and your father's chair. He asked for this Feast himself, the autumn before he died, and never told anybody why. He had been going to stand up, about now, with a cup in his hand. You stand up. It goes quiet, all the way to the doors.`,
  options: [
    { id: 'father', label: 'To my father', hint: 'Half of them called him the Cold.',
      effects: [{ honor: 4 }, { rel: 5, house: 'hollin' }], hidden: STRIKE(),
      outcome: `They get up: two hundred chairs, like a landslide. Thane Rowan of Hollin turns his cup over, and lets it run out on the floor. It is what his people do for the dead. He has never done it for a southerner.` },
    { id: 'fire', label: 'To the fire', hint: 'It was always the toast, until him.',
      effects: [{ keepers: 5 }, { rel: 5, house: 'sarn' }, { rel: -4, house: 'hollin' }], hidden: STRIKE(),
      outcome: `Every brazier in the hall jumps, all at once, a foot into the air, and people scream and then laugh. Thane Rowan has not lifted his cup. He has put his hand flat on top of it.` },
    { id: 'say', label: '"What was he hiding?"', hint: 'Somebody in this room knows.',
      effects: [{ dread: 4 }, { lords: 3 }], hidden: STRIKE().concat([{ flag: 'asked_the_hall' }]),
      outcome: `It is so quiet that you can hear the wax. The Luminary looks at his plate. The Thane looks at the Luminary. Far down the table a knife is put down, gently, as if it might wake someone.` },
    { id: 'name', label: 'Say who killed him', hint: 'Out loud. You had better be right.',
      req: S => (S.traitor && S.traitor.exposed ? 'They all know who killed him.' : !flag(S, 'ledger_open') ? 'You don\'t know that anybody did.' : (S.clues || []).length < 6 || here(S).length < 2 ? 'You have not enough to say it with.' : null),
      effects: [{ dread: 3 }], hidden: [{ later: 'stand_and_point', in: 0 }],
      outcome: `"My father didn't fall," you say. You can hear it go down the hall from table to table, like a plate rolling. You had never before heard two hundred people stop eating.` },
  ],
});
// the three of them at the high table, and your arm coming up
function here(S) { return SEATS3.filter(s => sits(S, s, ID[s])); }
const AT = { chancellor: `Osric has put down his spoon.`, marshal: `Sir Brannoch is looking straight in front of him.`, whisperer: `Ilse is looking at you.` };
const SAID = {
  chancellor: {
    yes: `"Oh, dear," says Osric. He folds his napkin. "I had so hoped that we might get as far as the cheese." He isn't looking at you. He is looking down the hall, at Mister Sallow of the bank, and he nods.`,
    no: x => `Osric looks behind him, to see who you mean. There isn't anybody behind him. "Me?" he says. The whole of the hall is staring at Osric. That is why nobody is looking at ${x}.`,
  },
  marshal: {
    yes: S => `He gets up. He is looking at the window. "Get your people away from the doors," says Sir Brannoch. "You've about five minutes. ` + (flag(S, 'fed_lies') ? `I left the postern off the latch at sundown."` : `I opened the gate at sundown."`) + ` He undoes his collar. "I'm sorry about the dinner," he says.`,
    no: x => `Sir Brannoch stands up, because you have spoken to him. "No, {grace}," he says. His face has gone grey. The whole of the hall is staring at Sir Brannoch. That is why nobody is looking at ${x}.`,
  },
  whisperer: {
    yes: `"Yes," says Ilse. She sounds almost relieved. She leans forward, and pinches out the candle in front of her, as one does at bedtime. Then the next one goes out by itself, and the next, all the way down the hall.`,
    no: x => `"I'm told that I'd have done it better," says Ilse, and her voice shakes. The whole of the hall is staring at Ilse. That is why nobody is looking at ${x}.`,
  },
};
const POINT = { chancellor: ['Osric', 'He taught you to count.'], marshal: ['Sir Brannoch', 'He put you on your first horse.'], whisperer: ['Ilse', 'She brought the soup, when you had the cough.'] };
decision({
  id: 'stand_and_point', kind: 'chain', title: 'Your arm comes up', scene: 'feast', speaker: 'none', order: 0, urgent: true,
  text: S => `They are all looking at you. Then, one by one, they look along the high table. You look, too. ` + here(S).map(s => AT[s]).join(' ') +
    ` They have been at every birthday you can remember. You have the name ready. Your arm has already started to come up.`,
  options: SEATS3.map(s => ({
    id: s, label: POINT[s][0], hint: POINT[s][1], req: S => (sits(S, s, ID[s]) ? null : 'That chair is empty.'),
    effects: [], hidden: [{ flag: 'pointed', v: 'right', if: is(s) }, { flag: 'accused_right', if: is(s) }, { flag: 'pointed', v: 'wrong', if: isnt(s) }, { loyalty: -20, seat: s, if: isnt(s) }].concat(STRIKE()),
    outcome: S => (is(s)(S) ? (typeof SAID[s].yes === 'function' ? SAID[s].yes(S) : SAID[s].yes) : SAID[s].no(FIRST[T(S)])),
  })).concat([{
    id: 'sit', label: 'Put it down again', hint: 'You are not sure. You thought that you were.',
    effects: [{ dread: -3 }, { lords: -3 }], hidden: STRIKE(),
    outcome: `He was tired, you say, and it is a steep stair. You sit down. You have knocked your cup over. Along the high table one of the three lets out a long breath. You can't tell which.`,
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
const STRUCK = [{ do: 'expose' }, { do: 'struck' }, { rel: -30, house: 'patron', why: 'You are still alive. That was not the plan.' }];
const debts = S => (S.debt && S.debt.owed > 0 ? `your` : `your father's`);
decision({
  id: 'strike_c', kind: 'chain', title: 'The bill', scene: 'feast', speaker: 'none', order: 0, urgent: true, long: true,
  text: S => (taken(S)
    ? `Mister Sallow, of the bank, stands up with the sweet course, taps his glass, and begins to read ${debts(S)} debts aloud. He gets as far as the third one. He is looking for Osric, who isn't there. Then he looks at ` + (flag(S, 'feast_door') === 'chancellor'
      ? `the hired guards, who have been told to shut the doors at about this point, and who are looking at each other.`
      : `his clerks. He has brought sixty clerks. They were to shut the doors at about this point, and they are looking at each other.`)
    : `Mister Sallow, of the bank, stands up with the sweet course, taps his glass, and begins to read ${debts(S)} debts aloud. Item by item. He isn't enjoying it. While he reads, ` + (flag(S, 'feast_door') === 'chancellor'
      ? `the hired guards are shutting the doors from the inside.` : `sixty of his clerks have got up and are shutting the doors from the inside.`) +
      north(S, { marshal: ` There is one left. Quince is standing in it.`, whisperer: ` There is one left. The girl with the soup is standing in it.`, own: ` There is one left. Jem is standing in it.`,
        chancellor: ` The one at the north door looks at you, and then at the key in his hand. He hasn't turned it.` }) +
      (flag(S, 'pointed') === 'right' ? ` Osric has sat down again. He is folding his napkin smaller and smaller.` : flag(S, 'traitor_warned') ? ` You look round for Osric. He was already looking at you.`
        : flag(S, 'fed_lies') ? ` They had been told that half your guard was at the coast. It is standing along the wall.`
        : ` Osric has not looked up. He is folding his napkin into four, and then into eight.`) +
      beside(S, { patron: ` Lady Ysolde is looking at her plate.`, dravane: ` Beside you the Queen puts down her fork. "How very rude," she says.`,
        sarn: ` Beside you the Luminary is asking them, please, to remember that they are guests.`, hollin: ` Beside you Thane Rowan has taken off his coat at last.` })),
  options: [
    { id: 'doors', label: 'Take back the doors', hint: 'Your guard against the bank\'s, in evening clothes.',
      effects: fight('merrow', 'hall', { why: 'All of them, here in the hall, against your household guard.' }), hidden: STRUCK,
      outcome: `You have a chair in your hands. You don't remember picking it up. All down the hall people are getting to their feet, and you can see each of them working out which side of the table they are on.` },
    { id: 'pay', label: 'Pay them double, now', hint: 'They are only hired.',
      effects: [{ gold: -110, scale: true }, { lords: -8 }], hidden: STRUCK.concat([{ later: 'feast_paid', in: 0 }]),
      outcome: S => `It takes every coin in the house, and ` + (flag(S, 'silver_sold') ? `the candlesticks` : `your mother's silver`) + `. They count it on the high table, in among the plates. One of them says thank you. Then they open the doors again and stand beside them, as if nothing had happened.` },
    { id: 'wagon', label: 'Leave them. Catch the wagon.', hint: 'Your treasury is already at the river. The guests will suffer.',
      effects: [{ rel: -5, house: 'all' }].concat(fight('merrow', 'road', { k: 0.8, why: 'Only the ones with the wagon, so there are fewer to beat.' })), hidden: STRUCK,
      outcome: `You go out by the kitchen, with six riders and somebody's horse. Behind you there is a noise like a great many plates.` },
  ],
});
decision({
  id: 'strike_m', kind: 'chain', title: 'The open gate', scene: 'burning', speaker: 'none', order: 0, urgent: true, long: true,
  text: S => (taken(S)
    ? `There are black banners in the lower field. They have come up to your postern in the dark, four hundred of them, without a sound, and lifted it on the left. It is locked. They had been told that it wouldn't be. From the wall you can hear them discussing it.`
    : flag(S, 'fed_lies')
      ? `There are black banners in the lower field. They have come up to your postern in the dark, and lifted it on the left, and it has jammed. In the yard Sir Brannoch, in your father's old surcoat, stands in front of a third of your host, listening to them try. He looks up and sees you. He looks at the hinge.`
      : (flag(S, 'pointed') === 'right' ? `It is four minutes. There are black banners in the lower field, and the gate is open, as he said. Sir Brannoch`
        : `There are black banners in the lower field, and a gate is standing open that Sir Brannoch shut himself at sundown. Everybody saw him do it. He`) +
      ` has put on your father's old surcoat, the one from Eskarne. He is in the yard with a third of your host, waiting for you.` +
      (flag(S, 'traitor_warned') && flag(S, 'pointed') !== 'right' ? ` You had told him that you knew. He has used the time.` : ``) +
      north(S, { marshal: ` Quince has run all the way from the north door to tell you, holding his helmet on.`, whisperer: ` The girl with the soup has barred the north door, by herself.`, own: ` Jem has the north door, and his pitchfork.`,
        chancellor: ` The hired men have gone, all but the one on the north door.` }) +
      beside(S, { patron: ` The Queen's chair is empty.`, merrow: ` Lady Ysolde has asked the way to your strongroom, and is sitting on it.`, sarn: ` The Luminary has rolled up his sleeves, and is asking for hot water.`, hollin: ` Thane Rowan has taken off his coat at last.` })),
  options: [
    { id: 'gate', label: 'Hold the gatehouse', hint: 'It is wide enough for six men.',
      effects: fight('dravane', 'gate', { why: 'All of them, at the open gate. Your townspeople help you to hold it.' }), hidden: STRUCK,
      outcome: `Somebody gets your arm through the wrong strap. All the way down the stair you can hear the guests above you, asking one another whether this is part of it.` },
    { id: 'town', label: 'Give up the lower town', hint: 'Fight from the walls. There are people down there.',
      effects: [{ commons: -7 }, { pop: -1, p: 'seat' }].concat(fight('dravane', 'wall', { k: 0.85, walls: true, why: 'You stand on the wall, and they have to climb it. Fewer of them get that far.' })), hidden: STRUCK,
      outcome: `The inner gate comes down. People go on arriving at the other side of it. You make yourself stand where you can see them.` },
    { id: 'price', label: 'Go and ask their price', hint: 'There is always a price. It will be more than gold.',
      effects: [{ gold: -110, scale: true }, { honor: -7 }, { lords: -5 }, { rel: 10, house: 'dravane' }], hidden: STRUCK.concat([{ flag: 'knelt' }, { later: 'feast_paid', in: 0 }]),
      outcome: `You walk out to them across the grass, in your good shoes. A boy holds the lantern. The Queen's captain could not be kinder. It's a long way back, with your knees wet, and the whole wall has watched you do it.` },
  ],
});
decision({
  id: 'strike_w', kind: 'chain', title: 'Nine hundred candles', scene: 'burning', speaker: 'none', order: 0, urgent: true, long: true,
  text: S => (taken(S)
    ? `The candles go out, at the lower tables only, and a man near the door begins to sing. You know the tune. Nobody takes it up. You can hear him decide to go on with it by himself. In the lower town there are some dozens of torches, and they are coming up the hill in no sort of order.`
    : flag(S, 'fed_lies')
      ? (flag(S, 'pointed') === 'right' ? `It is dark now.` : `Every candle in the hall goes out at once.`) + ` Then there is singing, very quiet, and you know the tune. Ilse used to hum it over the letters. Then there is a great noise at the north door, where the first forty of them, with knives, have found three musicians and a harp. You had told the dog that you would be sitting there.`
      : (flag(S, 'pointed') === 'right' ? `It is dark now.` : `Every candle in the hall goes out at once.`) + ` There is only breathing. Then a man near the door begins to sing, quietly, and you know the tune. Ilse used to hum it over the letters. In the lower town they are singing it too, and coming up the hill with torches.` +
      (flag(S, 'traitor_warned') && flag(S, 'pointed') !== 'right' ? ` You had told her that you knew. She has used the time.` : ``) +
      north(S, { marshal: ` "North door's shut, {grace}!" shouts Quince. His voice cracks in the middle.`, whisperer: ` There is a crash by the north door, like a tureen and somebody's head.`, own: ` "Which ones do I hit?" shouts Jem.`,
        chancellor: ` Somebody has put his back against the north door, and is holding it shut.` }) +
      beside(S, { patron: ` You put out a hand to your right. The chair is still warm, and it is empty.`, dravane: ` Then, in the window behind the Queen, a yellow eye opens. It gives quite a good light.`,
        merrow: ` "Don't move," says Lady Ysolde, close to your ear. "I've counted the steps."`, hollin: ` Somewhere on your right a man is taking off his coat.` })),
  options: [
    { id: 'dark', label: 'Fight in the dark', hint: 'You know the hall. They don\'t.',
      effects: fight('sarn', 'hall', { why: 'All of them, here in the hall, against your household guard.' }), hidden: STRUCK,
      outcome: `You get under the table, which is not what the songs will say, and along it, on your hands and knees, among the shoes. You come up beside the guards. One of them very nearly kills you.` },
    { id: 'light', label: 'Light it with the fire', hint: 'It will tire {warden}, and everybody will see.',
      effects: [{ ember: -3 }].concat(fight('sarn', 'hall', { k: 0.7, why: 'A third of them never get as far as you.' })), hidden: STRUCK.concat([{ rel: -5, house: 'hollin', why: 'They had snow in Hollin that night, and none the night before.' }]), agenda: null,
      outcome: `It comes up out of the floor. Every brazier, every sconce, the candle in every hand. For a second you see it all, held still: who is standing, and who has got a knife, and who is only holding somebody's hand.` },
    { id: 'bells', label: 'Ring the town bells', hint: 'If the town loves you, it will come.',
      effects: [{ do: 'battle', foe: 'sarn', at: 'seat', win: 'feast_won', lose: 'feast_lost', size: 0.55, kind: 'hall', why: 'The Commons like you well enough: they will come, and stop half of them on the way.' + TAKE, if: S => S.estates.commons >= 50 },
        { do: 'battle', foe: 'sarn', at: 'seat', win: 'feast_won', lose: 'feast_lost', size: 1.15, kind: 'hall', why: 'The Commons would have to be at 50 for the town to come. Nobody will, and more of them get in.' + TAKE, if: S => S.estates.commons < 50 }], hidden: STRUCK,
      outcome: S => (S.estates.commons >= 50
        ? `There is nothing but the bell. Then, under the singing, there is another noise, a good deal less tuneful. It is the tanners. They have brought their poles.`
        : `The bell goes on and on. Down in the town, one after another, you see the shutters close.`) },
  ],
});
const NEXT = [{ later: 'one_question', in: 0, if: S => !flag(S, 'judged') }];
decision({
  id: 'feast_won', kind: 'chain', title: 'The pies are still warm', scene: 'feast', speaker: 'none', order: 0, urgent: true, long: true,
  text: S => (chose(S, 'strike_c') === 'wagon' ? `The wagon is back in the yard before midnight, and the pies are still warm. ` : (T(S) === 'whisperer' && !taken(S) ? `It is over before anybody has found a light. ` : `It is over before the candles are. `) + `The pies are still warm. ` + (T(S) === 'chancellor' ? `The wagon had stuck at the river. ` : ``)) + `There are forty-one of them, under the long tablecloths, side by side, theirs and yours, and somebody has gone along and put a napkin under every head. ` +
    (north(S, { marshal: `The fourth from the end is Quince. The helmet is on his chest. `, whisperer: `The fourth from the end is the girl from the north door. She really was only the soup. `,
      own: `Cook is on the floor beside the fourth from the end. It is Jem. She had told him to look nice. `, chancellor: `The fourth from the end is the man from the north door. You never did get his name. ` })) + `Up in the gallery the musicians are sitting with their fiddles on their knees. They would like to know if you want anything.`,
  options: [
    { id: 'names', label: 'Learn the forty-one names', hint: 'Theirs as well.',
      effects: [{ honor: 5 }, { commons: 4 }], hidden: NEXT,
      outcome: `It takes until three. One of them nobody knows. He has a clean collar, and a letter in his pocket, and it is only about a cow. You write down, "a man with a brown beard, whose cow is better".` },
    { id: 'play', label: 'Ask them to play', hint: 'Two hundred people are watching how you take it.',
      effects: [{ lords: 6 }, { dread: 3 }], hidden: NEXT,
      outcome: `They play the one they had been going to play. The houses of the north sit up straight and eat their pudding. They will be talking about it for thirty years. Not one of them, afterwards, will be able to say what the pudding was.` },
    { id: 'chair', label: 'Sit down in his chair', hint: 'You have been on your feet since noon.',
      effects: [{ keepers: 3 }, { lords: 3 }], hidden: NEXT,
      outcome: `It is a very uncomfortable chair. You had never known that about him. He sat in it for thirty years, and people used to say that he looked stern.` },
  ],
});
// What had happened before there was anything to answer. The card shows it once, above the answers (done: true).
const TOOK = { gold: -45, scale: true, why: 'What they took with them, before you could answer.', done: true }, STALLS = { raze: 'market', p: 'seat', why: 'They burned the stalls on their way out.', done: true };
decision({
  id: 'feast_lost', kind: 'chain', title: 'What they came for', scene: 'ashes', speaker: 'none', order: 0, urgent: true, long: true,
  text: S => by(S, {
    chancellor: `They got what they came for, and went. They have emptied the strongroom, down to the shelves, and swept it, and left a receipt. `,
    marshal: `They had the gate for an hour, and then they went. They have taken the horses, and every spear in the armoury, and the armoury door. `,
    whisperer: `They got what they came for, and went. The silver is still on the tables. It was paper they wanted. They have burned your father's desk, and half the archive. `,
  }) + `They had been told not to hurt you. You have this from a boy with a broken collarbone, whom they left behind. He is anxious for you to know that he was only there to hold a torch.`,
  options: [
    { id: 'boy', label: 'Have his shoulder set', hint: 'He is about fifteen.',
      effects: [TOOK, STALLS, { gold: -25, scale: true, why: 'What the bone-setter asked.' }, { honor: 4 }], hidden: NEXT,
      outcome: S => `He cries when they do it, and says sorry for crying. Then he tells the bone-setter everything he knows. It isn't much. ` + by(S, { chancellor: `A man with a black ribbon on his hat paid them`, marshal: `They had practised it, on a gate in a field`, whisperer: `A man with a priest's haircut blessed them` }) + `, and there was soup.` },
    { id: 'count', label: 'Count what is left', hint: 'It will not take long.',
      effects: [TOOK, STALLS, { commons: -3 }], hidden: NEXT,
      outcome: `Some spoons. A horse, which is lame. Nearly everybody. You had not expected that number to be so high, and you do it again, on your fingers, to be sure.` },
    { id: 'hang', label: 'Hang him at the gate', hint: 'Somebody has to be seen to pay.',
      effects: [TOOK, STALLS, { dread: 8 }, { honor: -5 }], hidden: NEXT,
      outcome: `It is done before it is properly light. The torch is still there in the morning, leaning on the wall where he had put it, carefully, so that it wouldn't set fire to anything.` },
  ],
});
decision({
  id: 'feast_paid', kind: 'chain', title: 'Nobody was killed', scene: 'feast', speaker: 'none', order: 0, urgent: true, long: true,
  text: S => (T(S) === 'chancellor' ? `The wagon has come back into the yard with the same man driving it. He would like somebody to sign for it. ` : ``) + `Nobody was killed. People keep on saying so, on their way out, while they look for their cloaks. They are very kind about it. Some of them press your hand. By midnight the hall is empty, except for you, and nine kinds of pie, and the guards at the far door` + (flag(S, 'judged') ? `, who don't know where to look.` : `, with somebody between them.`),
  options: [
    { id: 'pies', label: 'Send the pies into town', hint: 'All nine kinds.',
      effects: [{ commons: 6 }], hidden: NEXT,
      outcome: `They go down the hill on doors, with a man on each corner. For years afterwards there are people in Cinderfell who think of that as the best night of their lives.` },
    { id: 'sit', label: 'Stay where you are', hint: 'They can wait. You waited.',
      effects: [{ dread: 4 }], hidden: NEXT,
      outcome: S => `The candles go out by themselves, one at a time, the way they were supposed to. When there are only three left, ` + (flag(S, 'judged') ? `you get up, and see to those yourself, with your fingers.` : `you tell the guards that they can bring the prisoner over.`) },
  ],
});

// ------------------------------------------------------------------- the one who did it
decision({
  id: 'one_question', kind: 'chain', title: 'One question', scene: 'council', speaker: 'none', order: 0, urgent: true, long: true,
  text: S => by(S, {
    chancellor: `Osric has put his chain of office on the table, square to the edge. "Poppy," he says. "In the milk. I measured it twice. He thanked me for it, and he went down to his fire, as he always did, and sat on the stair, and that was all." He moves the chain a little. "He was going to put it out, {grace}. In front of everybody we'd borrowed against it. I asked him why, four times. He said I'd hear it with the rest of them."`,
    marshal: `They have let Sir Brannoch sit, because of the knee. "I've buried four thousand men for your family," he says. "The Queen of Dravane offered me a war with nobody in it. One man, on a stair, who went down there every night by himself. And Wenna home." He looks at his hands. "I didn't push him hard."`,
    whisperer: `Ilse has folded her hands where everybody can see them. "He thought that I had come to light him down," she says. "He gave me his arm. It's a steep stair." Dawnspire took her in, when she was four, and nearly dead. She has only ever worked for one house, and it wasn't yours. "He was going to tell people something, {grace}. I've seen what they do when they are told. I was there the last time."`,
  }),
  options: [
    { id: 'say', label: 'What would he have said?', hint: 'It is what he died of.',
      effects: [], hidden: [{ flag: 'asked_traitor', v: 'say' }, { later: 'judge', in: 0 }],
      outcome: S => by(S, {
        chancellor: `"I don't know," says Osric. "I killed my oldest friend over the beginning of a sentence. I never heard the end of it." He squares the chain again. "I should so like to know what it was."`,
        marshal: `"I never asked. He tried to tell me once, at Eskarne, on the wall, twenty years back. I said, tell me after. We were busy." He rubs his knee. "He never tried again."`,
        whisperer: `"I read ten pages before I burned them," says Ilse. "He wasn't a good writer. It was all true." She moves the candle, so that it isn't in your eyes. "I'd rather you hated me for this than knew it."`,
      }) },
    { id: 'know', label: 'Did he know?', hint: 'At the end. That it was you.',
      effects: [], hidden: [{ flag: 'asked_traitor', v: 'know' }, { later: 'judge', in: 0 }],
      outcome: S => by(S, {
        chancellor: `"He said the stair seemed longer than usual," says Osric. "He asked me to sit with him. I've told myself that he'd have said." He looks for his spectacles, which he is wearing. "I did his collar, after. Nobody else knew how he liked it."`,
        marshal: `"He looked round," says Sir Brannoch. "He said, 'Is it your knee? Take my arm.'" That is as far as he can get with it.`,
        whisperer: `"No," says Ilse. "He thought he'd slipped. He said he was only tired, and would I mind staying." She hides her hands. "I didn't mind. I stayed until it was over. I'm told that it was an hour. I'd have said it was longer."`,
      }) },
    { id: 'me', label: S => by(S, { chancellor: 'You taught me to count', marshal: 'You taught me to ride', whisperer: 'Was any of it real?' }), hint: 'It isn\'t really a question.',
      effects: [], hidden: [{ flag: 'asked_traitor', v: 'me' }, { later: 'judge', in: 0 }],
      outcome: S => by(S, {
        chancellor: `"With biscuits," says Osric. "You ate the evidence." And then he puts a hand over his eyes, and there is no sound but the guards, trying not to hear.`,
        marshal: `"You fell off," he says. "You got straight back on. I went in to tell him, and he'd been watching from the window, white as a sheet. He said, don't tell them I saw."`,
        whisperer: `"I'm told I am a very good liar," says Ilse. "The dog did like me. That was real." She thinks. "And the soup, when you had the cough. Nobody had asked me to do that."`,
      }) },
  ],
});
decision({
  id: 'judge', kind: 'chain', title: 'Before it is light', scene: 'council', speaker: 'none', order: 0, urgent: true,
  text: S => `It is nearly light. There is a cell, and a road, and there is a block in the yard with clean straw round it. That was seen to overnight. {warden} has stopped crying, and is only sitting there. The guards are very interested in the wall. ${FIRST[T(S)]} is watching you patiently, the way you'd wait for a child to find the word.`,
  options: [
    { id: 'block', label: 'The block', hint: 'It is what the law says.',
      effects: [{ dread: 7 }, { lords: 5 }, { rel: -8, house: 'patron' }], hidden: [{ flag: 'judged', v: 'block' }, { do: 'seat_falls', seat: 'traitor', fate: 'dead' }],
      outcome: S => by(S, {
        chancellor: `He asks for a moment, and uses it to straighten the straw. Then he asks if somebody would hold his spectacles. Nobody moves, so you do.`,
        marshal: `He can't kneel, because of the knee. Two of his own men help him down. One of them keeps hold of his sleeve until the end.`,
        whisperer: `She hums, all the way across the yard. By now you know the tune. It stops in the middle of a line.`,
      }) },
    { id: 'cell', label: 'A cell', hint: S => `You will always know that ${is('whisperer')(S) ? 'she' : 'he'} is down there.`,
      effects: [{ honor: 5 }, { lords: -4 }], hidden: [{ flag: 'judged', v: 'cell' }, { do: 'seat_falls', seat: 'traitor', fate: 'jailed' }],
      outcome: S => by(S, {
        chancellor: `In the spring a set of accounts comes up from the cell, finished, and correct to the penny. Sundries has a line drawn through it.`,
        marshal: `You give him the one with a window on the practice yard. After a month or so you hear him through the bars, telling somebody about their elbows.`,
        whisperer: `The gaolers stop gossiping outside her door. In the spring she sends up a note, the only one, to ask if they might be allowed to start again.`,
      }) },
    { id: 'patron', label: S => by(S, { chancellor: 'Back to the bank', marshal: 'Back to the Queen', whisperer: 'Back to Dawnspire' }), hint: 'Alive, and by the front gate.',
      effects: [{ rel: 6, house: 'patron' }, { commons: 3 }, { lords: -6 }], hidden: [{ flag: 'judged', v: 'patron' }, { do: 'seat_falls', seat: 'traitor', fate: 'exiled' }],
      outcome: S => by(S, {
        chancellor: `You send him to the bank, in the bank's own wagon, and ask them for a receipt. They give you one. "One chancellor," it says. "Used."`,
        marshal: `He goes on his own horse, because nobody will be the one to take it. You hear later that Wenna met him at the gate, and that neither of them knew what to do with their arms.`,
        whisperer: `It takes her a fortnight, on foot. They say she passed the Luminary on the steps as if he weren't there, and went into the chapel. She has not spoken since, to anyone.`,
      }) },
  ],
});

// ------------------------------------------------------------------- everybody else at the table
decision({
  id: 'the_other_two', kind: 'story', title: 'The ones you didn\'t name', scene: 'council', speaker: 'none', order: 24, patient: 14,
  trigger: S => !!flag(S, 'judged') && !chose(S, 'taken_wrong') && flag(S, 'pointed') !== 'wrong' && S.t >= 11 && S.t <= 17 && S.t > seen(S, 'judge') &&
    ['osric', 'brannoch', 'ilse'].filter((p, i) => sits(S, ['chancellor', 'marshal', 'whisperer'][i], p)).length === 2,
  text: S => by(S, {
    chancellor: `Sir Brannoch and Ilse have asked to see you together, which has never happened. They sat at your table for a year, knowing what you were looking at. "I used to practise it," says Sir Brannoch. "What I'd say, when you said my name." "So did I," says Ilse. "I was going to cry," she tells him. "I'd worked out where."`,
    marshal: `Osric and Ilse have asked to see you together, which has never happened. They sat at your table for a year, knowing what you were looking at. "I had put my affairs in order," says Osric. "It took an afternoon." "I'd found him a boat," says Ilse. Osric turns round. "I didn't know that," he says. "No," says Ilse. "I'm told you get seasick."`,
    whisperer: `Osric and Sir Brannoch have asked to see you together. They have both been drinking. They sat at your table for a year, knowing what you were looking at. "He thought it was me," says Osric. "I thought it was him," says Sir Brannoch. "We've been so polite," says Osric, and begins to laugh, and can't stop.`,
  }),
  options: [
    { id: 'sorry', label: 'I\'m sorry', hint: 'Rulers don\'t, as a rule.',
      effects: [{ loyalty: 12, seat: 'all' }, { lords: -3 }], hidden: [{ flag: 'said_sorry' }],
      outcome: `Neither of them knows what to do about it. In the end one of them says that it looks like rain, and all three of you agree about that, warmly, until it is time for bed.` },
    { id: 'again', label: 'I\'d do it again', hint: 'It is true.',
      effects: [{ dread: 4 }, { lords: 4 }, { loyalty: -3, seat: 'all' }], hidden: [],
      outcome: `"Good," comes the answer. "So you ought." But they don't sit as near to you, that evening, and the door of the council chamber is left a little open from then on.` },
    { id: 'drink', label: 'Get down the good bottle', hint: 'Your father was saving it. He never said for what.',
      effects: [{ loyalty: 7, seat: 'all' }, { gold: -10 }], hidden: [{ flag: 'good_bottle' }],
      outcome: S => `It has turned to vinegar. You all drink it. Toward morning one of them tells a story about ${FIRST[T(S)]}, a funny one, from years ago, and gets nearly to the end before remembering.` },
  ],
});
// the innocent who was accused, once everybody knows better. ctx.seat is the one wronged
const WR = { chancellor: 'wronged_c', marshal: 'wronged_m', whisperer: 'wronged_w', warden: 'wronged_t' };
const wronged = S => Object.keys(WR).filter(s => flag(S, WR[s]) && T(S) !== s)[0] || null;
// whoever has been sitting in that chair since, when it is wanted back
const GIVES = {
  mara: `Mara has got up out of it, and is holding the cushion. It was always too near the window, she says.`,
  corwin: `Red Corwin has torn up his contract, and is looking for somewhere to put the halves.`,
  tansy: `Tansy has got up out of it. She says that she would sooner do the soup.`,
  ansel: `Brother Ansel is beside it with the rake, handle first. You have never seen anyone so glad.`,
};
decision({
  id: 'the_wrong_one', kind: 'story', title: 'You had said it aloud', scene: 'council', speaker: 'none', order: 4, urgent: true,
  trigger: S => !!flag(S, 'judged') && S.t >= 10 && !!wronged(S) && S.t >= seen(S, 'judge'),
  setup: S => ({ seat: wronged(S) }),
  text: (S, c) => {
    const seat = WR[c.seat] ? c.seat : 'chancellor', n = FIRST[seat], fate = flag(S, WR[seat]) || 'cell';
    if (fate === 'cell') return `You go down yourself, with the key. ` + ({
      chancellor: `Osric has been told. He has swept, and is sitting on the edge of the bed with his hands on his knees. "It was quite a reasonable mistake," he says. "I have been over your working." He has got very thin. "You carried something wrong, {grace}. Early on."`,
      marshal: `Sir Brannoch has been told. He always gets up when you come in, and he doesn't get up. "I could hear them drilling," he says. "They've been dropping their left. I shouted, the first week." He rubs his knee. "They couldn't tell where it was coming from."`,
      whisperer: `Ilse has been told. She was told before you were, she says, by the rats. She has got smaller. "You needn't say anything," she says. "I'd only remember it. I remember everything, that's the trouble."`,
      warden: `Mother Thessaly has been told. She is in the gaoler's own chair, winding wool with the gaoler. "There you are," she says, as if you had been out late. "Sit down, you look dreadful." It has honestly not crossed her mind that you might want forgiving.`,
    })[seat];
    if (fate === 'block') return `There is the matter of the stone. ${n} was put in the corner by the north wall, where they put them, without a name. You have stood there long enough to get wet. The sexton has come over with his hat off, to ask what you would like it to say, and whether you would like it to be moved.`;
    return `It takes them two months to find ${n}. ` + ({
      chancellor: `He is teaching sums in a fishing village, to eight children, for his board. He asks your man to wait outside until the end of the lesson. It is subtraction. Then he says that he will come, certainly, but that he would like to finish the term.`,
      marshal: `He is guarding a field of turnips, for a widow, down on the Reedwick side. He has dug it a ditch. "Who's got the levy?" he says, and your man tells him. Sir Brannoch walks to the end of the ditch and back. "Well, that won't do," he says.`,
      whisperer: `That is to say that they don't. She finds them. Your man wakes up at an inn, and there is a note in his boot. "Yes, I heard," it says. "I'm told that you have been talking in your sleep."`,
      warden: `She had got as far as the infirmary at Harrowdale, and they gave her a ward. She has kept her bag packed the whole time, under the bed. "I told them," she says to your man. "I said, it's only a muddle. They'll send."`,
    })[seat];
  },
  options: [
    { id: 'sorry', label: 'Say so, before everyone', hint: 'As loudly as you said the other thing.',
      effects: [{ honor: 8 }, { lords: -5 }, { commons: 4 }],
      hidden: [{ flag: 'righted' }].concat(Object.keys(WR).map(s => ({ appoint: ID[s], seat: s, if: (S, c) => c.seat === s && flag(S, WR[s]) !== 'block' }))),
      outcome: (S, c) => (flag(S, WR[c.seat]) === 'block'
        ? `You have the hall filled, and you say it. It takes one breath. They don't know whether to clap. An old man near the back puts his hat on, thinks better of it, and takes it off again.`
        : `You have the hall filled, and you say it, and the chair is there. ` + (GIVES[who(S, c.seat)] || `There is a cushion on it, which is new.`) + ` It is a long way to walk, from the door.`) },
    { id: 'quiet', label: 'Put it right, quietly', hint: 'Some things are nobody\'s business.',
      effects: [{ gold: -50, scale: true }, { honor: 2 }], hidden: [{ flag: 'righted_quietly' }],
      outcome: (S, c) => (flag(S, WR[c.seat]) === 'block'
        ? `It is moved at night, to the row by the south wall, where your own people are. In the morning there's a new stone with a name on it. Nobody says anything to you. Everybody has seen it.`
        : c.seat === 'warden' ? `There is a small house, with a good roof, next door to the infirmary. You send a pie at midwinter. It comes back with one bite out of it, and a note about the pastry.`
          : `There is a pension, and a small house with a good roof. You send a pie at midwinter. It is always acknowledged by return, properly, in a hand that you would know anywhere.`) },
    { id: 'leave', label: 'Leave it', hint: 'Nothing that you say will help.',
      effects: [{ dread: 3 }, { honor: -5 }], hidden: [{ flag: 'never_righted' }],
      outcome: `You are probably right about that. It is only that afterwards, for years, whenever a council goes quiet, it is the same chair that they are all being careful of.` },
  ],
});
// named out loud in front of two hundred people, and it was not them. Each of them takes it at a different temperature
const pointedAt = S => { const s = chose(S, 'stand_and_point'); return flag(S, 'pointed') === 'wrong' && ID[s] && sits(S, s, ID[s]) ? s : null; };
decision({
  id: 'pointed_at', kind: 'story', title: 'The one you pointed at', scene: 'council', speaker: S => pointedAt(S) || 'none', order: 3, urgent: true,
  cause: 'Because of whom you named at the Feast.',
  trigger: S => !!flag(S, 'judged') && S.t >= 11 && S.t <= 14 && !!pointedAt(S),
  setup: S => { const s = pointedAt(S); return s ? { seat: s } : null; },
  text: (S, c) => ({
    chancellor: `Osric hasn't been in to supper since the Feast. He sends the figures up with a clerk. Tonight you go down to him. "I looked behind me," says Osric. "To see who it was." He goes on ruling a line. "There wasn't anybody there, {grace}. I am sixty-three. I have kept your family's books for thirty years, and I looked behind me."`,
    marshal: `In thirty years nobody has heard Sir Brannoch shout indoors. They can hear him in the stables. "I'd have died for you! I was sat there working out which door I'd do it in! And you put your arm up," he says, "and it was me!" Then he can't think of what comes next. He is still pointing. He puts his hand away.`,
    whisperer: `"You can't sleep on your left side," says Ilse. "You bite your thumb when you're adding up. When you were eleven the dog died, and you told everybody that you had a cold." She hasn't sat down. "I know all of that about you, {grace}. What was it that you thought you knew about me?"`,
  }[c.seat] || `There is an empty place at supper, and everybody passes the salt round it.`),
  options: [
    { id: 'hall', label: 'Take it back, out loud', hint: 'In the same place, to the same people.',
      effects: [{ loyalty: 16, seat: 'ctx' }, { lords: -4 }, { honor: 4 }], hidden: [{ flag: 'righted' }],
      outcome: (S, c) => ({
        chancellor: `You say that you were wrong, and whom you were wrong about. This time he doesn't look behind him. He stands up, and bows, and sits down again, and asks the man beside him to pass the salt.`,
        marshal: `You say it on your feet, with both your arms at your sides. Sir Brannoch has stood up too, because you did. Neither of you can work out how to sit down again. In the end the whole hall gets up, to help.`,
        whisperer: `You say that you hadn't known one thing about her, and that you had thought you did. Ilse finishes her pudding. In the morning there is a list on your pillow. It is short. Number one is that she can't swim.`,
      }[c.seat] || `It is easier than it was the first time, and nobody claps.`) },
    { id: 'here', label: 'Say it here', hint: 'It is smaller, and you both know that.',
      effects: [{ loyalty: 6, seat: 'ctx' }], hidden: [],
      outcome: (S, c) => ({
        chancellor: `"Thank you, {grace}," says Osric. "That's very handsome." He blots the line, and turns the page, and rules another. He is at supper the next night. He has asked for the chair with its back to the wall.`,
        marshal: `"Right," says Sir Brannoch. He has lost his voice. "Right you are." He gets as far as the stair. "I'd not have minded so much," he says, "if you'd looked sorry while you did it."`,
        whisperer: `"Thank you," says Ilse. "I shall remember that as well." She means it kindly. You had forgotten that she can't do the other thing.`,
      }[c.seat] || `It doesn't take long.`) },
    { id: 'why', label: 'Show the ledger', hint: 'You had your reasons. You wrote them down.',
      effects: [{ loyalty: -5, seat: 'ctx' }, { lords: 3 }, { dread: 2 }], hidden: [],
      outcome: (S, c) => ({
        chancellor: `He puts on his spectacles, and goes down the page with a pencil, and is perfectly fair. "No, I see," says Osric. "I'd have said me." He has found a mistake in one of your dates. He corrects it, and gives you back the book.`,
        marshal: `He reads all of it, with his finger under the words. "That's good work, that," says Sir Brannoch. "Better than I'd have done." He gives it back. "You could have asked me. I'd have said no. Then you'd have known."`,
        whisperer: `She reads it once, which is all she needs. "It's well put together," says Ilse. "I'd have hired you." At the door she stops. "The bit about the key is wrong. He gave it to me. I've still got the ribbon."`,
      }[c.seat] || `It is a very good ledger. That is the worst of it.`) },
  ],
});

// ------------------------------------------------------------------- new faces
const vacant = (S, seat) => !!S.council && !!S.council[seat] && !S.council[seat].who && S.t !== 10 && S.t > Math.max(seen(S, 'judge'), seen(S, 'taken_wrong'));
const from = (S, h) => (!status(S, h) ? (owns(S, HOUSE[h].seat) ? `You hold ${PROVINCES[HOUSE[h].seat].name} now. Nobody there will come to yours.` : 'There is nobody left there to ask.') : status(S, h) === 'war' ? `You are at war with ${HOUSE[h].name}.` : null);
// Brother Ansel went out into the snow (cut_page, by_heart in north.js), and the night porter has his coat
const noAnsel = S => !!flag(S, 'ansel_went') || !!chose(S, 'by_heart');
decision({
  id: 'new_chancellor', kind: 'story', title: 'A goat with a pension', scene: 'council', speaker: 'petitioner', speakerName: 'Mara Quill, a clerk', order: 8, urgent: true,
  trigger: S => vacant(S, 'chancellor'),
  text: `Mara Quill has been doing the chancellor's work since the chair fell empty, from a stool, because nobody told her not to. She has found six years of rent that no one had asked for, and a goat which has been drawing a pension since your grandfather's day. "I'd like the chair," she says. "And I'd like it moved nearer the window."`,
  options: [
    { id: 'mara', label: 'Give her the chair', hint: 'She will tell you when you are wrong. Out loud.',
      effects: [{ gold: 60 }, { lords: -4 }], hidden: [{ appoint: 'mara', seat: 'chancellor' }],
      outcome: `She moves it herself, that evening, with a good deal of noise. The goat, after a review of the paperwork, is allowed to keep its pension.` },
    { id: 'merrow', label: S => (known('chancellor')(S) ? 'Ask Lanternford for somebody' : 'Take Lady Ysolde\'s nephew'), hint: S => (known('chancellor')(S) ? 'They vote on everything. They will vote on this.' : 'He comes free. Nothing from Merrow is free.'),
      req: S => from(S, known('chancellor')(S) ? 'lanternford' : 'merrow'),
      effects: [{ rel: 14, house: 'merrow', if: unknown('chancellor') }, { debt: -60, if: unknown('chancellor') }, { rel: 14, house: 'lanternford', if: known('chancellor') }, { gold: 20, if: known('chancellor') }],
      hidden: [{ flag: 'merrow_clerk', if: unknown('chancellor') }, { flag: 'two_chancellors', if: known('chancellor') }], agenda: 'merrow',
      outcome: S => (known('chancellor')(S) ? `They send you the man who won the vote, by two, and also the man who lost it, because it didn't seem fair. They have the chair on alternate days. The books have never been so thoroughly checked.`
        : `He arrives with his own pens. He is quick, and pleasant, and within a week he knows where everything is. Mara goes back down to the exchequer, and takes the stool with her.`) },
    { id: 'self', label: 'Do the sums yourself', hint: 'It will save a salary, and cost you your evenings.',
      effects: [{ gold: 35 }, { honor: 2 }, { lords: 2 }], hidden: [{ flag: 'own_sums' }],
      outcome: `You had forgotten that you were good at it. You catch yourself, about midnight, squaring the paper to the edge of the desk.` },
  ],
});
decision({
  id: 'new_marshal', kind: 'story', title: 'Not a loyal man', scene: 'field', speaker: 'petitioner', speakerName: 'Red Corwin, a captain for hire', order: 8, urgent: true,
  trigger: S => vacant(S, 'marshal'),
  text: S => (flag(S, 'corwin_hunted')
    ? `Nobody has come about the marshal's chair. The captains all know what became of Red Corwin, whom you rode down for the sake of a few carts. His sword is hanging in your hall, with the contract still tied to it. {marshal} has been giving the orders, and has asked you twice now, politely, whose they ought to be.`
    : `Red Corwin has come about the chair. He is forty-nine. He has fought for eleven rulers, and been paid by nine. He hasn't dressed up. "I won't say that I'm loyal, {grace}," he says. "You've had loyal." He puts a contract on the table, and smooths it out with the side of his hand. "That says what I'll do. And it says when I stop."`),
  options: [
    { id: 'corwin', label: 'Give him the host', hint: 'He is cheap to begin with.', req: S => (flag(S, 'corwin_hunted') ? 'He is dead. You had him ridden down.' : null),
      effects: [{ gold: -40, scale: true }, { unit: 'sellswords' }, { lords: -5 }], hidden: [{ appoint: 'corwin', seat: 'marshal' }],
      outcome: `He walks the wall on the first night and finds three men asleep. He doesn't shout. He takes their left boots. In the morning they have to come and ask him for them, in front of everybody.` },
    { id: 'dravane', label: S => (known('marshal')(S) ? 'Ask Hollin for a captain' : 'Ask Drakespire for a captain'), hint: S => (known('marshal')(S) ? 'They don\'t hold with armies. They may know somebody.' : 'The Queen will send you a very good one.'),
      req: S => from(S, known('marshal')(S) ? 'hollin' : 'dravane'),
      effects: [{ rel: 14, house: 'dravane', if: unknown('marshal') }, { unit: 'riders', if: unknown('marshal') }, { rel: 14, house: 'hollin', if: known('marshal') }, { unit: 'rangers', if: known('marshal') }],
      hidden: [{ flag: 'dravane_captain', if: unknown('marshal') }, { flag: 'hollin_captain', if: known('marshal') }], agenda: 'dravane',
      outcome: S => (known('marshal')(S) ? `She is sixty, with a bow that is taller than she is. One night she takes the whole host into the woods, and comes home without them. They are all back by Thursday. You can't hear them now, when they walk.`
        : `She is excellent. The host has never been so well drilled. She writes home every Sunday, and she makes no secret of it. It would be odd, she says, if she didn't.`) },
    { id: 'self', label: 'Lead them yourself', hint: 'You fell off your first horse, too.',
      effects: [{ dread: 3 }, { lords: 4 }, { manpower: 1 }], hidden: [{ flag: 'own_host' }],
      outcome: `The first morning you turn the whole line left when you meant right, and two hundred men walk into the duck pond. Nobody laughs until you do. After that they would go anywhere.` },
  ],
});
decision({
  id: 'new_whisperer', kind: 'story', title: 'Who carries the soup', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Tansy, a scullion', order: 8, urgent: true,
  trigger: S => vacant(S, 'whisperer'),
  text: S => (flag(S, 'feast_door') === 'whisperer' && flag(S, 'doors_counted') && chose(S, 'feast_won') ? `There is a new girl bringing your soup. Tonight she has stopped beside the table.` : `The girl who brings your soup has stopped beside the table.`) + ` Tansy, seventeen, with a burn on one wrist. "There's a man coming tomorrow about the whisperer's job," she says. "He'll tell you that he's cheap. He's being paid by somebody else as well." She puts the bowl down, and doesn't spill it. "Nobody looks at who carries the soup."`,
  options: [
    { id: 'tansy', label: 'Give her the job', hint: 'She is seventeen. She has been doing it for four years.',
      effects: [{ commons: 4 }, { lords: -4 }], hidden: [{ appoint: 'tansy', seat: 'whisperer' }],
      outcome: `She asks if she can go on doing the soup. You say that she needn't. "No," says Tansy, "I mean, I'd have to." It takes you a moment.` },
    { id: 'sarn', label: 'See the man instead', hint: 'You would at least know whose he was.', req: S => from(S, known('whisperer')(S) ? 'merrow' : 'sarn'),
      effects: [{ rel: 12, house: 'sarn', if: unknown('whisperer') }, { keepers: 5, if: unknown('whisperer') }, { rel: 12, house: 'merrow', if: known('whisperer') }, { lords: 3, if: known('whisperer') }],
      hidden: [{ flag: 'sarn_ears', if: unknown('whisperer') }, { flag: 'merrow_ears', if: known('whisperer') }], agenda: 'sarn',
      outcome: S => (known('whisperer')(S) ? `He is discreet, and quick, and he bills you by the word. You always know exactly what Lady Ysolde has been told, because it is on the bill, at half price.`
        : `He is discreet, well read, and devout. You always know exactly what he is going to tell Dawnspire, because he asks you first how you would like it put.`) },
    { id: 'none', label: 'Leave the chair empty', hint: 'You have had enough of being told things.',
      effects: [{ honor: 4 }, { gold: 20 }], hidden: [{ flag: 'no_whisperer' }],
      outcome: `It is wonderfully quiet. You had not realised how much of it was about people's suppers. Some weeks go by before it strikes you that you have no idea what is going on.` },
  ],
});
const OTHERS = [
    { id: 'sarn', label: 'Ask Dawnspire for a warden', hint: 'They will send somebody who loves it.', req: S => from(S, 'sarn'),
      effects: [{ rel: 14, house: 'sarn' }, { ember: 2 }, { keepers: 4 }], hidden: [{ flag: 'sarn_warden' }, { ash: 6 }], agenda: 'sarn',
      outcome: `Two of them come, in white, with their own cushions. The fire is a foot higher by the evening. "It was hungry," one of them says to you, reproachfully, as if you kept a dog.` },
    { id: 'self', label: 'Sit with it yourself', hint: 'Your father did.',
      effects: [{ keepers: -3 }, { honor: 3 }, { lords: -2 }], hidden: [{ flag: 'own_fire' }],
      outcome: `You take a chair down, and your letters. It settles. After a week or two you notice that you've moved the chair, a little at a time, so that you never quite have your back to it.` },
];
decision({
  id: 'new_warden', kind: 'story', title: 'He has checked', scene: 'hearth', speaker: 'petitioner', speakerName: 'Brother Ansel', order: 28,
  trigger: S => vacant(S, 'warden') && !noAnsel(S),
  text: `Brother Ansel has been coming down to the fire since the chair fell empty, with a rake and a book about raking. He has lost an eyebrow. "I should say first that I don't think I'm holy," he says. "I've checked. But somebody has to be here, {grace}. It doesn't like to be left. It gets a sort of look."`,
  options: [
    { id: 'ansel', label: 'Give him the keys', hint: 'He is frightened of it. That may be as well.',
      effects: [{ keepers: 4 }, { honor: 2 }], hidden: [{ appoint: 'ansel', seat: 'warden' }],
      outcome: `He carries them down in both hands. You hear him, as you go up, reading aloud to it, sternly, from a history of drains.` },
  ].concat(OTHERS),
});
decision({
  id: 'porter_rake', kind: 'story', title: 'The same page every night', scene: 'hearth', speaker: 'petitioner', speakerName: 'The night porter', order: 28,
  trigger: S => vacant(S, 'warden') && noAnsel(S) && !flag(S, 'sarn_warden') && !flag(S, 'own_fire'),
  text: `The night porter has been going down to the fire since the chair fell empty. He's in Brother Ansel's coat, which doesn't meet in the middle, and he has Brother Ansel's book, about raking. He can't read it. "He told me that it doesn't like to be left, {grace}," says the porter. "It gets a sort of look, he said. I've seen it now."`,
  options: [
    { id: 'porter', label: 'Give him the rake', hint: 'He is up all night in any case.',
      effects: [{ keepers: 3 }, { commons: 3 }], hidden: [{ flag: 'porter_rake' }],
      outcome: `Somebody has taught him the first page. When you go by you can hear him reading it to the fire, the same page every night, with his finger under the words. It burns low, and very evenly.` },
  ].concat(OTHERS),
});

// ------------------------------------------------------------------- the last evening
wall({ who: 'The other cell', when: S => flag(S, 'judged') === 'cell' && is('chancellor')(S), text: 'Osric has sent up a note from his cell. The wall is thirteen buckets short, and he is sorry to mention it.' });
wall({ who: 'The other cell', when: S => flag(S, 'judged') === 'cell' && is('marshal')(S), text: 'Sir Brannoch has been let out. Nobody will say who by. He is on the east stair, seeing to people\'s straps.' });
wall({ who: 'The other cell', when: S => flag(S, 'judged') === 'cell' && is('whisperer')(S), text: 'Ilse\'s cell is open, and empty. Every man on the wall has found a hot stone in his pocket.' });
wall({ who: 'Wenna Hale', when: S => is('marshal')(S) && flag(S, 'judged') === 'patron', text: 'A girl on a tall grey horse came in at noon with sixty riders. She says her father taught her the way.' });
wall({ who: 'Quince', when: S => !!flag(S, 'doors_counted') && flag(S, 'feast_door') === 'marshal' && !chose(S, 'feast_won'), text: 'Quince is on the north gate. The helmet fits him now.' });
wall({ who: 'The hired man', when: S => !!flag(S, 'doors_counted') && flag(S, 'feast_door') === 'chancellor' && !chose(S, 'feast_won'), text: 'The hired man from the north door has come. It\'s Walter, he says. He thought you\'d want it for the list.' });
wall({ who: 'Tansy', when: S => who(S, 'whisperer') === 'tansy', text: 'Tansy is going along the wall with the soup. She stops for a word with every tenth man, and comes to you.' });
wall({ who: 'Mara Quill', when: S => who(S, 'chancellor') === 'mara', text: 'Mara Quill has counted them, out there. She started to laugh, and could not stop, and had to be taken in.' });
wall({ who: 'Red Corwin', when: S => who(S, 'marshal') === 'corwin', text: 'Red Corwin\'s contract ran out at noon. He has been seen to notice this, and go back to stacking stone.' });
wall({ who: 'The north wall', when: S => ['c', 'm', 'w', 't'].some(k => flag(S, 'wronged_' + k) === 'block') && !flag(S, 'righted') && !flag(S, 'righted_quietly'), text: 'Nobody will stand at the corner by the north wall. There is a stone there without a name on it.' });
wall({ who: 'Osric', when: S => sits(S, 'chancellor', 'osric') && !!flag(S, 'said_sorry'), text: 'Osric has a helmet on, over his spectacles. He is counting arrows into bundles of twenty, and squaring the ends.' });
