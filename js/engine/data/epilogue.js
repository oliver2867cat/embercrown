// How a reign ends: the closing card, the pages after it, and the name history gives the ruler.
// Shapes: docs/contract.md section 6. The rules that choose the pages are in js/engine/endings.js. Spoilers throughout.
import { home, flag, bond, chose, revealed, status, who, owns, rel, lampLit, emberSpent, lastOne, refuser, shutIn } from './storylib.js';
import { MORE_SLIDES } from './epilogue_more.js';        // told after these: of two pages about the same person the first that fits is the one

// ---------------------------------------------------------------------------------------- the closing card
// text: a string with tokens, or S => string. At most 90 words, shown as it is written (line breaks are paragraphs).
const place = S => (flag(S, 'lamp_gate') && !flag(S, 'lamp') ? `at the gate` : `under the north window`);
const lampAt = S => (flag(S, 'lamp') ? 'in the north window' : 'over the gate');
const holder = S => (S.prov && S.prov.cinderfell && S.prov.cinderfell.owner) || null;
const CONQUERED = {
  varkald: S => (flag(S, 'ulric_dead')
    ? `Your castle has fallen, and Runa Varkald is sitting in your chair. You had her husband, Baron Ulric, beheaded. She hasn't changed anything. She has only put his old lunch basket on the table, where everybody has to look at it.\nYou have a room on the east side. Some evenings she comes to your door, and asks you to sing something. The Baron always sang at that time of day, she says. She stands there until you do it.`
    : `Your castle has fallen, and Baron Ulric is sitting in your chair. It's too small for him, and he says so several times a day. He has put a toll on the stairs down to the magic fire. It's four pennies. He goes down there every evening, and pays himself, and counts it out loud.\nYou have a room on the east side, and on Sundays you are invited to dinner. He sings. He has never once mentioned that he won.`),
  merrow: () => `The Merrow Bank's soldiers have taken your castle. They haven't moved a thing. But there is a small label on every chair now, and on Tuesdays and Thursdays a clerk shows visitors around. You may come along, if you like. You pay at the door, the same as everybody else.\nThe clerk always stops in front of your desk. "This is where the last {ruler} used to sit," he says, "and do sums."`,
  dravane: () => `Queen Seraphine has taken your castle. When they brought you in, she stood up from your chair, to be polite. Then she remembered that it was hers now, and sat down again. She had the numbers with her. The war had cost four hundred and six of her soldiers, and nine hundred and thirty of yours. She read both of them out to you.\n"It was supposed to be fewer," said the Queen. She asked if there was anybody that you would like her to write to.`,
  sarn: () => `The priests of Sarn have taken your castle, and their leader, the Luminary, has been very kind to you. He came in barefoot. He went straight down the stairs, knelt, and fed your magic fire, and it has never burned so well.\nYou may stay as his guest. He eats the same food as you. He has asked you for only one thing, when you have a moment. He would like a list of everybody in town who lives alone.`,
};
export const ENDINGS = {
  candles: {
    id: 'candles', title: 'The Thousand Candles', win: true, scene: 'dawn',
    text: S => `That was all that the fire ever needed: a little cold from every house, every winter. Nobody had ever asked, because they were all too ashamed.` + (flag(S, 'candles_taken') ? ` Those who said no still don't know that they pay too.` : ``) + `\nIn your hall the cold ones began to shiver. They were alive. A thousand of them sat down at strangers' tables and were given soup.\nA woman in a nightgown took your hand, turned it over and felt if it was warm. It was your mother. ` +
      (flag(S, 'lamp') ? `"And who has been leaving that lamp on?" she asked.` : flag(S, 'lamp_gate') ? `"And who has moved my lamp?" she asked.` : `"And who has put out my lamp?" she asked. You told her.`),
  },
  kindling: {
    id: 'kindling', title: 'The Kindling', win: true, scene: 'dawn',
    text: S => {
      const all = `One life was enough. The cold ones stood still, and then they began to shiver. They were alive. By morning your hall was full of people crying and asking for blankets, and there weren't enough.\n`;
      if (flag(S, 'liora_burned')) return all + `They found Liora ${place(S)}, in her socks. She was dead. Your mother was holding her hand, and blowing on it to warm it.\nYou rule well, everybody says so. On the kitchen table there is a bowl with five walnuts in it, and Cook dusts around it. It's your turn.`;
      const you = `They found you ${place(S)}, barefoot, with snow on your eyelashes. You were dead. Your mother was holding your hand, and blowing on it to warm it.\n`;
      if (home(S)) return all + you + `In spring Liora was crowned, in her ugly knitted hat. There are always three places set at her table.`;
      return all + you + `For a year your people argued about who should have your chair. In the end they put a lamp on it.`;
    },
  },
  quenched: {
    id: 'quenched', title: 'The Quenched Crown', win: true, scene: 'ashes',
    text: S => `It took all night to put out the magic fire, and everybody who could carry a bucket. When it died, it made a sound like somebody putting down something heavy.\nIn the yard the cold ones sat down in the snow, like people who have finished their work, and didn't get up again. Your mother sat ${place(S)}. ` +
      (home(S) ? `Liora put her own cloak around her, and this time your mother kept it.` : `You put your own cloak around her, and this time she kept it.`) +
      `\nAfter that it was only winter. It was a hard one. Then spring came, and nobody had to die for it.`,
  },
  tyrant: {
    id: 'tyrant', title: 'The Ember Crown', win: true, scene: 'burning',
    text: S => `"All of them," you had said, and by midnight it was done. The fire had taken the cold ones, your mother too, and everybody who still lived in the north. People far away saw the light in the sky, and thought that it was morning.\nYour kingdom has never been so warm. In Harrowdale they grow lemons. You will live for a very long time.\n` +
      (flag(S, 'lamp') || flag(S, 'lamp_gate') ? `In spring a servant asked if he should go on lighting the lamp. You told him to take it down. Nobody is left out there to look at it.` : `You sleep very well.`),
  },
  // the reigns that stop before the end. Before the ruler knows about the fire, these keep quiet about it too
  ash: {
    id: 'ash', title: 'The Last Beacon', win: false, scene: 'snow',
    text: `The dead came in through the north gate, a little before dawn. They didn't break anything. They walked through the yard and the kitchen and down to your fire, like people who have come back for something that belongs to them. By noon it was snowing in your hall, and nobody there was alive.\nThe signal fire on the gate still burns. Nobody is left to put it out.\nA carter who got away looked back once. Somebody was standing in the snow under the north window, looking up. He thought that it was you.`,
  },
  rising: {
    id: 'rising', title: 'The People\'s Rising', win: false, scene: 'village',
    text: S => `Your own people have thrown you out. It began with one woman in Tallow Row, your poorest street. She put her empty basket down in the road, and sat down next to it. By noon thousands of people were sitting there.\nThey didn't hurt you. They gave you a coat and a loaf of bread, and walked you to the south gate.\n` +
      (S.liora && S.liora.role === 'rebel' ? `Your sister Liora was walking in front. "It was your turn," she said. "It was your turn for years, and you never moved."`
        : `A small boy wanted to know who you were. "That was the {ruler}," said his mother.`),
  },
  daggers: {
    id: 'daggers', title: 'The Lords\' Night', win: false, scene: 'feast',
    text: `Seven of your lords stabbed you at your own table, between the soup and the meat. Each of them did it once, so that nobody would ever know which of them had killed you. Then they sat down again and finished their dinner, because it seemed a waste not to.\nYoung Lord Peverell threw up in the hallway. For years he told people about it: how you had looked at them, one after another, all around the table, and then at the door, as if you were still expecting somebody.`,
  },
  pyre: {
    id: 'pyre', title: 'The Pyre', win: false, scene: 'burning',
    text: `The priests burned you, and they were sorry about it. First they read out what you had done wrong, all six pages, and stopped twice to ask if you were following. It was raining, so they had to use the good wood.\nThey gave the torch to a girl of fourteen. She begged them to choose somebody else. They told her that it was an honour.\nIt was a cold night. People who had only come to watch noticed that they were holding out their hands to the fire, to warm them.`,
  },
  bankrupt: {
    id: 'bankrupt', title: 'The Bank\'s Crown', win: false, scene: 'council',
    text: `You couldn't pay your debt, so the Merrow Bank has taken your kingdom instead. Two friendly clerks came with a cart, and a cushion for the crown. Now the bank owns the magic fire, the castle, the mill and even the rope on the well. You may stay, because people like to see a {ruler} on a balcony.\nYou still have the crown. But it has a number now, on a small white card, and whenever you want to wear it, you have to sign for it.`,
  },
  famine: {
    id: 'famine', title: 'The Empty Table', win: false, scene: 'kitchen',
    text: `Nobody threw you out. Nobody had the strength for it. The grain was gone, and your people went away, one family after another. They went at night, so as not to hurt your feelings. They made their beds before they left, and shut their doors.\nOne morning Cook put half an egg in front of you. Then she put on her coat. She had stayed three weeks longer than anybody else. Before she went, she washed the dishes.`,
  },
  conquered: {
    id: 'conquered', title: 'The Conquered Hall', win: false, scene: 'hall',
    text: S => (CONQUERED[holder(S)] ? CONQUERED[holder(S)](S)
      : `Your castle has fallen, and another flag is flying on the tower. You can see it from the room that they have given you. It's a good room, with a fire, and a guard at the door. His name is Dob, and he tells you the news. People have more or less got used to it, he says.\nThe new rulers have kept your market days, and your weights and measures. They spent a month looking for a mistake in them, says Dob, and they couldn't find one.`),
  },
};

// ---------------------------------------------------------------------------------------- questions the pages ask
// c.ending is the ending that is being told.
const is = (...l) => (S, c) => l.indexOf(c.ending) >= 0;
const good = is('candles', 'kindling', 'quenched'), won = is('candles', 'kindling', 'quenched', 'tyrant'), lost = (S, c) => !won(S, c);
const woke = is('candles', 'kindling');                                          // the cold ones felt the cold again, and lived
const quenched = is('quenched'), tyrant = is('tyrant'), candles = is('candles');
const all = (...l) => (S, c) => l.every(x => x(S, c));
const not = x => (S, c) => !x(S, c);
const has = (k, v) => S => (v === undefined ? !!flag(S, k) : flag(S, k) === v);
const did = (card, ...o) => S => (o.length ? o.indexOf(chose(S, card)) >= 0 : !!chose(S, card));
// does anybody in the house know what to do about the red sleep? Wood, soup, somebody always talking
const cure = S => ['warm_house', 'liora_nursed', 'liora_bark', 'doors_taught', 'buckle_warm'].some(k => !!flag(S, k));
const burned = (S, c) => c.ending === 'kindling' && !!flag(S, 'liora_burned');
// is the ruler still there, years afterwards?
const you = (S, c) => candles(S, c) || tyrant(S, c) || burned(S, c) || (quenched(S, c) && cure(S)) || ['rising', 'bankrupt', 'conquered'].indexOf(c.ending) >= 0;
const sister = (S, c) => home(S) && !(quenched(S, c) && flag(S, 'liora_fire') && !cure(S));
const T = S => (S.traitor && S.traitor.seat) || 'chancellor';
const guilty = (seat, fate) => S => T(S) === seat && flag(S, 'judged') === fate;
const NAME = { chancellor: 'Osric', marshal: 'Sir Brannoch', whisperer: 'Ilse' };
const sits = (seat, person) => S => who(S, seat) === person;
const there = h => S => !!status(S, h);
const oath = (S, id) => ((S.oaths || []).filter(o => o.id === id)[0] || {}).status || null;
const oaths = (S, st) => (S.oaths || []).filter(o => o.status === st).length;
const vowed = (id, st) => S => oath(S, id) === st;
const est = (S, k) => (S.estates && S.estates[k]) || 0;
const spared = S => (S.stats && S.stats.spared !== undefined ? S.stats.spared : 0.8);
const close = S => !!flag(S, 'seraphine_close') || !!flag(S, 'wed_seraphine');
const wrongly = S => ['c', 'm', 'w', 't'].filter(k => flag(S, 'wronged_' + k) === 'block')[0] || null;
const act3 = S => (S.flags && S.flags.act >= 3) || false;
const knowsHer = S => !!chose(S, 'letter_text');                    // who it is that comes back in the snow: it stands in your father's letter

// ---------------------------------------------------------------------------------------- the pages
// { id, group, pri: 1 (must be told) to 3 (if there is room), of (one page about the same person or house), when(S, c), scene, title, text }
// How many pages a group may have, and the order they come in, is GROUPS in endings.js. At most 60 words, 75 for the last one.
export const SLIDES = [
  // ------------------------------------------------ realm: what the land is like now
  { id: 'realm_candles', group: 'realm', when: candles, scene: 'village', title: 'One cold night a year',
    text: `One night every winter, it's cold in every house in the world. That is the price now, and people have made a party of it. They let the stove go out, invite the neighbours, and sit up together all night in their coats. In Lanternford there is a prize for the worst soup. The children look forward to it for months.` },
  { id: 'realm_burned', group: 'realm', when: burned, scene: 'hall', title: 'The warm place by the fire',
    text: `Everybody knows that your sister went out into the snow that night, and that you went back inside. Nobody has ever said a word about it. They are very kind to you. But whenever you come into a room, somebody gets up, to give you the warm place by the fire. You always say, "No, thank you."` },
  { id: 'realm_liora', group: 'realm', when: all(is('kindling'), home), scene: 'hall', title: 'How Liora rules',
    text: `Liora rules the way she always played the game with the walnuts: fast, and with her elbows on the table. Whoever wants something from her notices too late that there are five left, and that it's their turn. She pays all her debts on time. People say that an ugly knitted hat isn't right for a queen. So she wears it to every council.` },
  { id: 'realm_lamp', group: 'realm', when: is('kindling'), scene: 'hall', title: 'The lamp that rules the land',
    text: `The lamp is still standing in your chair. Your people had meant to find somebody better, and never got around to it. There is a committee that looks after the oil. The lamp hasn't started a war, and it hasn't raised the taxes. Farmers come from far away to tell it their troubles. They say that it's a good listener.` },
  { id: 'realm_quenched', group: 'realm', when: quenched, scene: 'village', title: 'Six weeks of winter',
    text: `There is no magic fire any more. For six weeks every winter it's too cold to work, so people sit close together, and sew, and put up with each other. On the first warm day they all go out and stand in the road with their eyes shut. This warmth wasn't taken from anybody. Nobody has to be thanked for it.` },
  { id: 'realm_tyrant', group: 'realm', when: tyrant, scene: 'harbour', title: 'A whale on the map',
    text: `Everything north of the river is empty. You gave all of it to the fire. The new maps don't show the towns that used to be there. They show a picture of a whale, because an empty space would make people ask. The wind from that side is always warm, even in winter. The lemons are excellent.` },
  { id: 'realm_came', group: 'realm', when: all(lost, not(is('ash', 'famine')), act3, revealed, not(has('told_realm'))), scene: 'wall', title: 'Nobody asked you',
    text: `That winter the cold ones came down from the north after all. The people who rule now had made the wall six feet higher. They stood on top of it and shouted, "What do you want?" Nobody down there answered. Only you had known what they wanted. They wanted to get warm. But nobody had ever asked you.` },
  { id: 'realm_ash', group: 'realm', when: is('ash'), scene: 'snow', title: 'The guard who nearly waved',
    text: `Your city lies under the snow. Farther south, the living have built a new wall along a river. It's better than yours was. Every evening a guard walks along it with a lantern. Last winter he wrote in his book: "Somebody stood on the other bank until morning, and looked at me. I nearly waved."` },
  { id: 'realm_rising', group: 'realm', when: is('rising'), scene: 'village', title: 'Your throne in the market',
    text: S => `Your throne stands in the market now, next to the pump. Anybody who has carried something heavy may sit in it. When it rains, there is a line.\n` +
      (flag(S, 'told_realm') ? `The people rule themselves, and they know what the magic fire costs, because you told them. They keep it very small. Two of them always watch it together, so that nobody has to be down there alone.`
        : `The people rule themselves, and they use the magic fire to bless everybody's fields, not only yours. That's much fairer. But in the hill farms a lot of children are ill. ` + (revealed(S) ? `You could have told them why.` : `Nobody knows why.`)) },
  { id: 'realm_daggers', group: 'realm', when: is('daggers'), scene: 'feast', title: 'Two kings and one crown',
    text: `Seven lords killed you, but there was only one crown. By spring two of them called themselves king, and the second one had to have a crown made, out of brass. They write to each other every week, very warmly. In every letter each of them invites the other to dinner. Neither of them has ever gone.` },
  { id: 'realm_pyre', group: 'realm', when: is('pyre'), scene: 'shrine', title: 'Roses in the middle of winter',
    text: `The priests use the magic fire every Sunday now, with singing. Six more of them have come to help. There are roses on the castle wall in the middle of winter, and people come from far away to see them.\nThe gravedigger has asked for another man. It's only because of the small graves, he says. He can manage the big ones alone.` },
  { id: 'realm_bankrupt', group: 'realm', when: is('bankrupt'), scene: 'harbour', title: 'A miracle in ten days',
    text: `The bank sells your fire's miracles now. You can order one at any of its offices. It takes about ten days, and you get a receipt. There is only one thing in the books that never comes out right. More and more poor people are dying, and nobody can find the reason. The bank has put a very good clerk on it.` },
  { id: 'realm_famine', group: 'realm', when: is('famine'), scene: 'waste', title: 'The only field in the kingdom',
    text: `Your grain carts had always leaked a little. The next summer was the best in thirty years, and barley came up by itself beside the road, in a line one step wide, from your gate all the way down to the ferry. It was the only field in the whole kingdom. Nobody was there to cut it.` },
  { id: 'realm_conquered', group: 'realm', when: is('conquered'), scene: 'village', title: 'The man with a different hat',
    text: `High up in the hills there are people who still haven't heard that you lost your castle. For them nothing has changed. The tax is the same as before. Only the man who comes for it has a different hat. One old woman asked him how you were. He said that you were well, and that you sent your regards.` },

  // ------------------------------------------------ estates: the people, all together
  { id: 'est_few', group: 'estates', pri: 1, when: all(won, S => spared(S) < 0.55), scene: 'village', title: 'Every second house is empty',
    text: S => `So many people died in the last winter that every second house in Tallow Row, your poorest street, is empty. Every Sunday the neighbours go in, light the stove, and sit there for an hour, so that the house doesn't fall to ruin.` + (chose(S, 'what_did_you_get') === 'land' ? ` A man from Skelby showed them how. He does it for a whole dead village.` : ` They always leave the best chair empty.`) },
  { id: 'est_gate', group: 'estates', pri: 1, when: all(good, has('six_lords', 'gate')), scene: 'wall', title: 'The six lords outside the gate',
    text: S => `Six of your lords had planned to lock you out of your own city. So on the last night you made them defend the north gate from the outside, and locked it behind them. ` + (flag(S, 'walls_fell') ? `The wall fell on both sides of it, but they held the gate. ` : `They held it, all six of them. `) + `Nobody remembered to let them back in until Thursday. They have told the story at every dinner since.` },
  { id: 'est_letters', group: 'estates', pri: 1, when: tyrant, scene: 'window', title: 'The letters that you don\'t open',
    text: `People write to you from all over the world. Their daughter is sick, or their barley won't grow. You help them all with the magic fire, and it is no trouble. In winter other letters come, from towns where people fall asleep and can't be woken. You know why. It is your fire that takes their warmth. You don't open those letters.` },
  { id: 'est_stones', group: 'estates', pri: 2, when: all(good, S => spared(S) >= 0.88 && !flag(S, 'walls_fell')), scene: 'village', title: 'The headstones nobody needed',
    text: `Before the last night your mason cut six hundred headstones, because he thought that so many people would die. He needed fewer than half of them. The rest are in the floor of the new market hall, with the smooth side up. On Saturdays there is music there, and people dance on them.` },
  { id: 'est_feet', group: 'estates', pri: 2, when: did('midsummer', 'dance'), scene: 'farm', title: 'The dance with your mistakes in it',
    text: `One midsummer night you danced on the bridge with your people, and you danced badly. Today there is a dance called The {title}'s Feet. You have to get every step wrong on purpose, and then do it all again, faster. People dance it at weddings. Nobody remembers any more whose feet they were.` },
  { id: 'est_names', group: 'estates', pri: 2, when: all(good, S => est(S, 'commons') >= 75), scene: 'farm', title: 'Thirty children called {name}',
    text: `The ordinary people of your city loved you, and they named their children after you. There are thirty of them now who are called {name}, and the teacher is in despair. When a mother in Tallow Row leans out of her window and shouts "{name}, supper!", eleven children come running.` },
  { id: 'est_silence', group: 'estates', pri: 1, when: all(won, S => est(S, 'commons') < 30), scene: 'village', title: 'What they say in Tallow Row',
    text: `You saved the city, but the poor never forgave you for how you ruled it. In Tallow Row, their street, nobody says a word against you. When your name comes up, they stop talking, all at once, and look at the floor until somebody changes the subject. The children can do it by the time they are six.` },
  { id: 'est_regret', group: 'estates', pri: 2, when: all(good, S => est(S, 'lords') < 25 && !flag(S, 'six_lords')), scene: 'hall', title: 'The lords who stayed at home',
    text: `Your lords couldn't stand you. On the last night, when everybody was needed on the wall, most of them didn't come. Afterwards they all wrote to say how sorry they were. One had been ill, and one had had a lame horse. There are nine letters, and the same clerk wrote all of them.` },
  { id: 'est_horse', group: 'estates', pri: 3, when: all(good, S => est(S, 'lords') >= 70), scene: 'hall', title: 'Your statue on a horse',
    text: `The lords were so pleased with you that they paid for a statue. It stands in front of the castle, and shows you on a horse. But everybody knew that you had fallen off almost every horse you ever rode. So the sculptor was careful. He gave you a very old horse, and it's asleep.` },
  { id: 'est_keepers', group: 'estates', pri: 2, when: quenched, scene: 'shrine', title: 'The priests without a fire',
    text: `The Keepers were the priests who looked after the magic fire. There are six hundred of them, and the fire is out. For two months they still got up at four every morning, and had nothing to do. Then they began to visit people who live alone, and to sit with them. They are very good at it. But they still come at four.` },
  { id: 'est_lot', group: 'estates', pri: 3, when: candles, scene: 'village', title: 'Lord Peverell visits a tanner',
    text: `Once every winter the whole world shares the cold, and nobody spends that night alone. They draw lots for who sits with whom. In the first year young Lord Peverell drew a tanner's house in your poorest street, and brought his own cushion. He has gone back there every year since. Now he leaves the cushion at home.` },
  { id: 'est_hats', group: 'estates', pri: 3, when: is('kindling'), scene: 'village', title: 'A hat for every child',
    text: S => `The magic fire takes whoever is coldest. ` + (flag(S, 'liora_burned') ? `So on the last night your sister Liora gave away her cloak and her boots, and it took nobody but her. ` : `So on the last night you gave away your hat and your boots, and it took nobody but you. `) + `People collected money for a monument, but couldn't agree on the words. In the end they spent it all on hats. Every child in the March gets one when the first snow falls. None of them fits.` },

  // ------------------------------------------------ price: what it cost, and whom
  { id: 'price_list', group: 'price', pri: 1, when: all(won, has('the_list', 'signed')), scene: 'crypt', title: 'The stone with two hundred names',
    text: S => `The Luminary of Sarn sent you a list of two hundred of your people who were to freeze for the magic fires. You signed it, and they died. Now all their names are on a stone in the castle yard. ` +
      (flag(S, 'struck_one') ? `Number thirty-one is crossed out, because you saved somebody you knew. Above it is the name of the girl who went instead. She was six.` : `The mason was told to copy the list exactly. So at the bottom, under the two hundred names, he has carved your signature.`) },
  { id: 'price_doors', group: 'price', pri: 1, when: all(woke, has('road_closed')), scene: 'waste', title: 'They came back to their doors',
    text: `Two thousand people once fled to your gate. They had brought everything, even their front doors. You closed the road to them. So they left the doors standing in a row across it, and walked into the mist. In the spring they woke from the cold and came back. Each family found its own door, went through it, and shut it behind them.` },
  { id: 'price_doors2', group: 'price', pri: 1, when: all(has('road_closed'), not(woke)), scene: 'waste', title: 'The doors across the north road',
    text: `Two thousand people once fled to your gate from the mist, each family with its own front door. You closed the road to them, and nobody ever saw them again. Their doors are still standing side by side across the north road, all of them shut. The carts drive around them. In the first winter one of the drivers got down and knocked.` },
  { id: 'price_archer', group: 'price', pri: 1, when: all(woke, did('wrong_way', 'hang')), scene: 'hall', title: 'The archer\'s wife looks for him',
    text: `Your best archer once climbed over the wall, to bring shoes to his dead wife in the mist. You hanged him as a deserter. When the cold ones woke, his wife was with them, barefoot and alive. She went from table to table in your hall, looking for him. He was the best shot in the March, she said. Somebody must know him.` },
  { id: 'price_milestone', group: 'price', pri: 1, when: all(good, has('turned_away')), scene: 'snow', title: 'The one you sent away',
    text: (S, c) => ({
      osric: `Osric, your old chancellor, had betrayed you. Near the end he came back to help, with a spear that he was holding upside down. You sent him away, and he kept watch at the first milestone, alone. Nobody has seen him since. His spear is still stuck in the ground there. It is the right way up.`,
      brannoch: `Sir Brannoch, your old marshal, had betrayed you. Near the end he came back to help, and you sent him away. So he guarded the south road alone. They found him dead at the first milestone, sitting down, because of his bad knee. Hundreds of footprints led up to him in the snow. None went past him.`,
      ilse: `Ilse, your old spy, had betrayed you. Near the end she came back with a lantern to help, and you sent her away. Nobody has seen her since. But every night a lantern is burning at the first milestone. The castle dog runs out there at ten o'clock, and comes home for breakfast. He smells of sausage.`,
      miller: `In your first war you had a mill burned down. Near the end the miller still came to help you, with a club and his cat, and you sent him away. Nobody knows what became of him. But the cat is still sitting on the first milestone, with its back to your gate. It won't come in, so Cook brings its dinner out.`,
    }[lastOne(S)] || `Near the end a priest from Sarn came to your gate, alone, and you sent her away. Later they found her at the first milestone, frozen to death. She had met two lost children on the road, and had taken them in her arms. ` + (woke(S, c) ? `She had wrapped them in her own coat. The children were warm.` : `The children were alive. They were wearing her gloves, one each.`)) },
  { id: 'price_stone', group: 'price', pri: 1, when: all(won, S => !!wrongly(S), not(has('righted')), not(has('righted_quietly'))), scene: 'crypt', title: 'The grave without a name',
    text: S => `At the Feast you accused ` + ({ c: `Osric, your old chancellor,`, m: `Sir Brannoch, your old marshal,`, w: `Ilse, your old spy,`, t: `old Mother Thessaly` }[wrongly(S)] || `somebody`) + ` of killing your father, and ordered a beheading. ` + ({ c: `Osric`, m: `Sir Brannoch`, w: `Ilse`, t: `Thessaly` }[wrongly(S)] || `That person`) + ` was innocent, and you never put it right. The grave is by the north wall, and there is no name on the stone. The gardener cuts the grass around it. For the last bit he always kneels down, and does it by hand.` },
  { id: 'price_taken', group: 'price', pri: 1, when: has('candles_taken'), scene: 'window', title: 'They think that it\'s the weather',
    text: S => `You asked every house to share a little of the cold. ` + ({ varkald: 'The people of Varkald', dravane: 'The people of Dravane', hollin: 'The forest people of Hollin', lanternford: 'The people of Lanternford', stonekin: 'The Stonekin in the mountains', fens: 'The river people of the Fens', merrow: 'The people of Merrow', sarn: 'The people of Sarn' }[refuser(S)] || 'One house, far away,') + ` said no. You made them take their share anyway, in secret. Now there is one night every winter when they all sleep badly, and blame the weather. You have started a letter to tell them the truth. So far you have written the date.` },
  { id: 'price_cake', group: 'price', pri: 2, when: all(is('candles', 'quenched'), you, did('jubilee_2', 'send')), scene: 'hall', title: 'The cake from the healed',
    text: `You once sent a hundred sick people to the Luminary's great healing day, although you knew that others would freeze to death for it. All hundred came home healthy. Every midwinter they come up to the castle in their good coats and bring you a cake, to say thank you. You always cut it yourself. Nobody has noticed yet that you never eat any.` },
  { id: 'price_cap', group: 'price', pri: 2, when: has('small_cap'), scene: 'window', title: 'The blue cap in your desk',
    text: (S, c) => `You hanged a man who had come to kill you. The people who sent him had taken his little boy, to force him to do it. After the hanging they sent you the boy's cap, in blue wool. ` + (you(S, c) ? `It's still at the back of your desk drawer. You have never found out the boy's name. His father had only ever called him "my boy".`
      : `It was still in your desk drawer when they cleared your room. Nobody knew whose it was. The steward's little son wears it now.`) },
  { id: 'price_ford', group: 'price', pri: 2, when: has('hanged_at_ford'), scene: 'field', title: 'The ford without trees',
    text: `You caught six of the Baron's raiders at the ford, and hanged them all from the trees there. The youngest was sixteen. One night, not long after, somebody came and cut down every one of those trees, and left them lying where they fell. Nobody ever said who it was. Horses still won't stop there to drink.` },
  { id: 'price_cloth', group: 'price', pri: 1, when: all(won, revealed, S => emberSpent(S) === 0), scene: 'hall', title: 'The hermit\'s empty cloth',
    text: `The hermit carried a cloth with him, to put a stone into it for every time that you used the magic fire. You never did. Now the cloth is in a glass case in your hall, where the crown used to be. Visitors look at it for a long time. "But there are no stones in it," they say. "No," says the porter. "There aren't."` },
  { id: 'price_floor', group: 'price', pri: 2, when: all(good, revealed, S => emberSpent(S) >= 8), scene: 'hall', title: 'The stones in front of your chair',
    text: S => `The hermit had kept a stone for every bit of magic that you used, because for each of them somebody had frozen to death. When he left, the stones were lying on the top stair. There were ${emberSpent(S)} of them. The mason has set them into the floor in front of your chair. Whoever wants to sit there has to walk over them first.` },

  // ------------------------------------------------ vow: what your word was worth
  { id: 'vow_worthless', group: 'vow', pri: 1, when: S => oaths(S, 'broken') >= 3, scene: 'village', title: 'What your promises are worth',
    text: `You made a lot of promises in your reign, and you broke at least three of them. People in the March still talk about "a {ruler}'s promise". They say it about a chair with three legs, or about ice that is too thin to walk on. Children use the words every day, and don't know that they were ever about you.` },
  { id: 'vow_true', group: 'vow', pri: 1, when: S => !oaths(S, 'broken') && oaths(S, 'kept') >= 4, scene: 'farm', title: 'A handshake on your word',
    text: `You made many promises in your reign, and you kept every one. People noticed, even in Lanternford, the city where they vote about everything and write it all down. When two people there shake hands on something and trust each other without a paper, they say, "On {name}'s word." The lawyers have asked them to stop.` },
  { id: 'vow_quenched', group: 'vow', pri: 1, when: all(quenched, has('vow', 'keeper'), not(has('second_fire'))), scene: 'ashes', title: 'The fire that you swore to keep',
    text: `On the day you were crowned, you swore that the magic fire would never go out. You wrote it into the priests' book yourself. In the end you put it out with buckets. Under your promise somebody has added one line: "It didn't go out. It was put out." The priests talked about it for a whole evening, and decided to leave it there.` },
  { id: 'vow_basket', group: 'vow', pri: 1, when: all(good, has('second_fire')), scene: 'hearth', title: 'The ordinary fire',
    text: S => `On the day you were crowned, you swore that the fire would never go out. When you learned what the magic fire did to people, you lit an ordinary one next to it, in an iron basket. {warden} still gets up at four every morning to put wood on it. It smokes, and it spits at visitors. It has never gone out.` },
  { id: 'vow_foal', group: 'vow', pri: 1, when: all(good, has('ate_horses')), scene: 'farm', title: 'A foal with one white foot',
    text: `In the last winter your people ate their horses, because there was nothing else. The first one was yours, and it had one white foot. By spring there wasn't a single horse left in your land. But this year there was a foal standing in a field at Harrowdale. It has one white foot. Nobody knows where it came from.` },
  { id: 'vow_slate', group: 'vow', pri: 2, when: all(won, vowed('vow_shield', 'kept')), scene: 'village', title: 'Your promise on a slate',
    text: `On the day you were crowned, you swore that nobody would go hungry. Somebody wrote it on a slate, to remind you, and you kept your word. The slate hangs over the door of the big barn now. Once somebody wrote "so far" under your promise. By the next morning somebody else had wiped it off.` },
  { id: 'vow_nail', group: 'vow', pri: 2, when: all(won, vowed('vow_shield', 'broken')), scene: 'village', title: 'The empty nail',
    text: `On the day you were crowned, you swore that nobody would go hungry. People in Tallow Row, the poorest street, wrote it on a slate and hung it on a nail. You didn't keep your promise, and somebody took the slate down. The nail is still in the wall. Nobody hangs anything else on it, and nobody will pull it out.` },
  { id: 'vow_furniture', group: 'vow', pri: 1, when: all(good, did('due_restorer', 'hold')), scene: 'village', title: 'The village that unpacked again',
    text: `Four villages were on the wrong side of your line of walls, and you promised to protect them all the same. In the last one people had already carried their furniture out to the road. They carried it back in, and they still live there. In one house the big cupboard now stands in front of a window. They won't move it again.` },
  { id: 'vow_cart', group: 'vow', pri: 1, when: all(good, did('due_restorer', 'ask')), scene: 'farm', title: 'The village sends your cart back',
    text: `One village was on the wrong side of your line of walls, and didn't want to leave. So you left them a whole cart full of arrows. They are still there. This spring they sent the cart back, with a new wheel. Sixteen arrows were lying in it. They were sorry, they wrote, but they had needed the others.` },
  { id: 'vow_ditch', group: 'vow', pri: 1, when: all(good, did('due_restorer', 'line')), scene: 'farm', title: 'The old woman at the ditch',
    text: `You gave up four villages, because they were on the wrong side of your line of walls. Their people had to move to your side of it. One of them is an old woman. Every evening she steps over the ditch that marks the line, and stands for a while in the road where her house was. Then she comes back, and makes supper.` },
  { id: 'vow_border', group: 'vow', pri: 3, when: all(won, vowed('vow_restorer', 'kept')), scene: 'farm', title: 'Where the border used to be',
    text: `On the day you were crowned, you swore to win back your father's lost towns, and you did. Where the old border was, there is a field of barley now. Two old men once wanted to show their grandchildren the exact place. They argued about it until it was dark, and the grandchildren went home.` },
  { id: 'vow_thumb', group: 'vow', pri: 3, when: all(won, vowed('vow_restorer', 'broken')), scene: 'council', title: 'The worn place on the map',
    text: `On the day you were crowned, you swore to win back your father's lost towns. You didn't manage it. Nobody in your council ever said so. But whenever you came into the room, somebody quickly put a thumb on the map, over the towns that were missing. They did it for so many years that the map has a hole there.` },

  // ------------------------------------------------ houses: your neighbours
  { id: 'dra_failed', group: 'houses', of: 'dravane', pri: 1, when: all(won, has('seraphine', 'failed')), scene: 'drake', title: 'The dragon on the empty castle',
    text: `Your wife, Queen Seraphine, asked you for help when the cold ones came to Drakespire, her castle. You told her that you couldn't send any. The castle burned, and nobody has seen her since. In spring her dragon was found on top of the tower, curled around something in the snow. He won't let anybody near enough to see what it is.` },
  { id: 'dra_tyrant', group: 'houses', of: 'dravane', pri: 1, when: all(tyrant, there('dravane'), S => close(S) || !!flag(S, 'seraphine_friend')), scene: 'drake', title: 'The note from Queen Seraphine',
    text: `You fed all the cold ones to the magic fire, and they had once been people. Queen Seraphine, who rides the dragon, had been your friend until then. She came one last time, in spring. She had counted the people that you had burned. She put the number on your desk, on a folded piece of paper, and left. You have never unfolded it.` },
  { id: 'dra_dead', group: 'houses', of: 'dravane', pri: 1, when: all(is('kindling', 'daggers', 'pyre'), not(burned), there('dravane'), close), scene: 'drake', title: 'The Queen comes for her boots',
    text: S => (chose(S, 'open_window') === 'stay'
  ? `Queen Seraphine used to land her dragon on your roof, and leave her boots under your chair. She had about thirty happy days a year, she once told you, most of them with you. After your death she came for the boots. She sat down to put them on, and stayed until it was dark. "Today was going to be a happy one," she said.`
  : `Queen Seraphine used to fly to your castle on her dragon, and climb in through your window. In the spring after your death she came again, out of habit. The window was shut. In the morning Cook found her asleep on the roof outside it, with the dragon curled around her. Cook opened the window, and brought her breakfast.`) },
  { id: 'dra_burned', group: 'houses', of: 'dravane', pri: 1, when: all(burned, there('dravane'), close), scene: 'drake', title: 'The Queen\'s happy days',
    text: `Queen Seraphine, who rides the dragon, always counts the days in the year on which she was happy. Every New Year she used to tell you the number. Then your sister Liora died to save everybody. The Queen still comes, and sits with you for hours. But she doesn't tell you her number any more. She is afraid that yours would be zero.` },
  { id: 'dra_sum', group: 'houses', of: 'dravane', pri: 1, when: all(is('candles', 'quenched'), you, there('dravane'), close, not(has('dragon_used')), not(has('dragon_burned'))), scene: 'drake', title: 'Two hundred and eight happy days',
    text: `Queen Seraphine, who rides the dragon, counts the days in the year on which she is happy. Every New Year she sits on your roof with her boots off, and tells you the number. The first time it was about thirty. Last year it was two hundred and eight. She didn't believe it herself, so she counted again, and it was two hundred and nine.` },
  { id: 'dra_net', group: 'houses', of: 'dravane', pri: 2, when: all(good, has('seraphine', 'came'), not(has('dragon_used')), not(has('dragon_burned'))), scene: 'drake', title: 'The dragon and the swing',
    text: `When the cold ones came to Queen Seraphine's castle, you told her to bring her people to you. Her dragon carried the children through the air in a hay net. The net is still here. It hangs between two trees in your orchard, and the children use it as a swing. When they shout for him, the dragon comes and pushes.` },
  { id: 'dra_light', group: 'houses', of: 'dravane', pri: 2, when: all(good, has('seraphine', 'helped')), scene: 'drake', title: 'The light on the Queen\'s tower',
    text: `When your wife, Queen Seraphine, asked for help against the cold ones, you sent her every fourth soldier. A light on the tower of Drakespire, her castle, told you that they had got there. The war is long over, but the light still burns there every night. It doesn't warn anybody of anything. It only says that they are all still well.` },
  { id: 'dra_towers', group: 'houses', of: 'dravane', pri: 2, when: all(is('candles', 'quenched'), you, has('refused_seraphine'), there('dravane')), scene: 'drake', title: 'The Queen who counted your towers',
    text: `Queen Seraphine once offered to marry you, and you said no. She laughed, and on her way out she counted the towers of your castle. She never came to attack them. But years later she sent you a letter. The third tower from the left was leaning, she wrote, and somebody should look at it. You sent a mason up. She was right.` },

  { id: 'mer_vault', group: 'houses', of: 'merrow', pri: 1, when: all(quenched, has('hearth_pledged')), scene: 'harbour', title: 'What the bank got for your debt',
    text: `You owed Lady Ysolde's bank a lot of money, so you signed your magic fire over to it. Then your people put the fire out with buckets. In spring the bank sent a cart to collect it, and found a heap of wet ash. They took it anyway. It lies in the bank's vault, in a box with a number on it.` },
  { id: 'mer_flowers', group: 'houses', of: 'merrow', pri: 1, when: all(won, there('merrow'), S => T(S) === 'chancellor' && !!flag(S, 'judged')), scene: 'crypt', title: 'White roses for your father',
    text: `Osric, your old chancellor, killed your father, and he did it for the bank. Nobody has ever proved that Lady Ysolde, who owns the bank, knew about it. Every year she sends white roses for your father's tomb, to mark the day of his death. They always arrive one day too early. She has never said why.` },
  { id: 'mer_framed', group: 'houses', of: 'merrow', pri: 2, when: all(candles, there('merrow')), scene: 'harbour', title: 'A contract without a trick',
    text: `Every house in the world was asked to take a little of the cold, each winter, for ever. Lady Ysolde, who owns the bank, wanted it in writing. She read the paper twice and looked for the trick. There wasn't any. Nobody would get rich from it, and everybody would live. She has hung it on her wall, in a frame.` },
  { id: 'mer_portrait', group: 'houses', of: 'merrow', pri: 2, when: all(good, there('merrow'), vowed('debt_merrow', 'kept')), scene: 'harbour', title: 'Your portrait in the bank',
    text: `Your father left you a big debt at Lady Ysolde's bank. You swore to pay back every coin, and you did. Now a portrait of you hangs in the front hall of the bank, at Heron's Quay. Everybody who owes money has to walk past it. There is plenty of room for more portraits, but nobody else has ever paid everything back.` },
  { id: 'mer_owed', group: 'houses', of: 'merrow', pri: 3, when: all(good, you, there('merrow'), S => !!S.debt && S.debt.owed > 60), scene: 'harbour', title: 'You still owe the bank money',
    text: `The world was saved, but you still owe Lady Ysolde's bank a lot of money. Last month she sent you a letter about it. "There's no hurry," it said, and nothing else. In all her life she has never written that to anybody. {chancellor}, your chancellor, has shown the letter to three lawyers, to find out what she is planning.` },

  { id: 'sar_asked', group: 'houses', of: 'sarn', pri: 1, when: all(candles, there('sarn'), did('luminary_answer')), scene: 'hearth', title: 'What the Luminary hadn\'t done',
    text: `The Luminary of Sarn, the old holy man, had once had the same plan as you: everybody takes a little of the cold. But he wanted to do it in secret. He walked to your castle to check your numbers, and they were the same as his. "But you asked them first," he said, and sat down on the stairs. "I never thought of that."` },
  { id: 'sar_tyrant', group: 'houses', of: 'sarn', pri: 1, when: all(tyrant, there('sarn')), scene: 'waste', title: 'The Luminary admires your work',
    text: `For forty years the Luminary of Sarn, the old holy man, had worked out how many people must die to keep the others warm. You fed the cold ones to the fire instead, people who had frozen once already. In spring he came, and looked into your fire for a long time. "That's very good," he said. "My way was much too kind."` },
  { id: 'sar_round', group: 'houses', of: 'sarn', pri: 1, when: all(good, there('sarn'), did('malachars_light', 'how', 'no')), scene: 'farm', title: 'The Luminary\'s list',
    text: `The Luminary of Sarn, the old holy man, once brought you a list. Everybody on it would have had to die to stop the cold ones. You didn't let him do it, and they are all alive. Now he goes from house to house with the list. He has a cup of tea, and asks them how they are. Then he crosses off their name.` },

  { id: 'var_dead', group: 'houses', of: 'varkald', pri: 1, when: has('ulric_dead'), scene: 'field', title: 'No singing at Irontor',
    text: `When you had taken Irontor, Baron Ulric's castle, you had the Baron beheaded. He sang all the way to the block. At home he had sung every evening, so loudly that his soldiers stuffed wool into their ears. Now it is silent up there at night. An old sergeant says that he can't get used to it.` },
  { id: 'var_jailed', group: 'houses', of: 'varkald', pri: 1, when: all(won, has('ulric_jailed'), not(has('ulric_dead'))), scene: 'council', title: 'The Baron stays in jail',
    text: `Baron Ulric, your old enemy, has been in your jail since you took his castle. He likes it there, and in the evening he sings with the other prisoners. When the snow melted, your jailer unlocked his door and told him to go home. The Baron asked if he could finish his song first. It has a great many verses. He is still singing.` },
  { id: 'var_glove', group: 'houses', of: 'varkald', pri: 2, when: all(good, there('varkald'), did('ulric_no_toll'), S => status(S, 'varkald') !== 'war'), scene: 'field', title: 'The Baron\'s free bridge',
    text: `All his life Baron Ulric, your neighbour, made people pay to cross his bridge. When thousands came running from the cold ones, he let them over for nothing. Nobody has paid since. But he still stands there every morning with his hand out, out of habit. People think that he is saying hello, and shake it. He has had to buy a glove for it.` },
  { id: 'var_inn', group: 'houses', of: 'varkald', pri: 2, when: all(good, not(there('varkald')), not(has('ulric_dead')), not(has('ulric_jailed'))), scene: 'farm', title: 'Baron Ulric opens an inn',
    text: `Baron Ulric, who used to tax your road, has lost his castle and all his land. Now he runs an inn by the road to Reedwick. The beds are cheap, but he charges fourpence for using the stairs, and writes you a receipt. In the evening he sings. People travel a long way to stay there.` },
  { id: 'var_horse', group: 'houses', of: 'varkald', pri: 2, when: all(good, there('varkald'), not(has('ulric_dead')), S => rel(S, 'varkald') < 20), scene: 'field', title: 'The Baron\'s song about the war',
    text: `Baron Ulric, your neighbour, never liked you. Now he tells everybody that he beat the cold all by himself. He has had a song made about it, with a great many verses, and he sings it at every dinner. You are in the song too. In verse four he jumps on your back and rides into battle. You are his horse.` },

  { id: 'hol_lanterns', group: 'houses', of: 'hollin', pri: 1, when: all(good, has('children', 'hollin')), scene: 'snow', title: 'Twelve miles of lanterns',
    text: `Before the last night you sent four thousand and twelve children into the deep forest. Thane Rowan, the lord of the forest people, had hung lanterns on the trees for twelve miles, to show them the way. The children went home long ago. But every evening he still walks the twelve miles and lights them all. Somebody might want to visit, he says.` },
  { id: 'hol_corrections', group: 'houses', of: 'hollin', pri: 2, when: all(woke, there('hollin'), did('warm_house')), scene: 'shrine', title: 'The thirty who woke up',
    text: `Thane Rowan, the lord of the forest people, once showed you a secret hall. Thirty people sat there, as cold as stone. For ten years his people had told them stories, day and night. Then they all woke up on the same morning, and they had heard every word. One old woman says that some of them were told wrong. She has made a list.` },
  { id: 'hol_speech', group: 'houses', of: 'hollin', pri: 2, when: all(quenched, there('hollin'), did('warm_house')), scene: 'hall', title: 'The Thane\'s speech',
    text: `Thane Rowan, the lord of the forest people, always knew how to help somebody with the red sleep. You stay with them and talk, day and night. The city of Lanternford asked him to explain it to four hundred people. He stood up. "You just sit with them," he said, and sat down again. It was the best speech they had ever heard.` },

  { id: 'lan_vote', group: 'houses', of: 'lanternford', pri: 2, when: all(candles, there('lanternford')), scene: 'hall', title: 'The man who votes against it',
    text: `In Lanternford people vote about everything. Every autumn Odile Tarn, who leads the city, asks if they want to go on sharing the cold with the rest of the world. Every year they all say yes, except one man. He makes a speech against it, and votes no. But on the cold night, when every stove must go out, his is always the first.` },
  { id: 'lan_thanks', group: 'houses', of: 'lanternford', pri: 3, when: all(is('kindling', 'quenched'), there('lanternford')), scene: 'hall', title: 'Lanternford says thank you',
    text: `In Lanternford people vote about everything. When the long winter was over, they voted on whether to thank your kingdom for it. They talked for two days, and eleven people voted no. Then they sent a fine letter to your castle, with a seal on it. Page one says thank you. Pages two to nine are about the drains.` },
  { id: 'sto_opinion', group: 'houses', of: 'stonekin', pri: 3, when: all(won, there('stonekin')), scene: 'ruin', title: 'What the Stonekin think of you',
    text: `The Stonekin are miners in the mountains, and they never hurry. Somebody asked Elder Dagny, who leads them, what her people think of you. She thought about it for a whole week. Then she said that it was too early to tell. They will know in about two hundred years. She has written the date in her diary, so that nobody forgets to answer.` },
  { id: 'fen_count', group: 'houses', of: 'fens', pri: 1, when: all(good, has('children', 'maud')), scene: 'harbour', title: 'One child too many',
    text: `Before the last night you sent four thousand and twelve children down the river with Cutter Maud, the robber queen. Afterwards she brought them all back, and stood on the quay while they were counted. There were four thousand and thirteen. Nobody knows where she got the last one. "I'm a thief," said Maud, when they asked her. "What did you expect?"` },

  // ------------------------------------------------ council: the people at your table
  { id: 'cou_sentence', group: 'council', of: 'osric', pri: 1, when: all(good, guilty('chancellor', 'cell'), has('asked_traitor', 'say')), scene: 'council', title: 'What your father wanted to say',
    text: (S, c) => `Osric, your old chancellor, killed your father to keep him from telling a secret, and never even heard what it was. In the spring ` + (you(S, c) ? `you went down to his cell and told him` : `somebody went down to his cell and told him`) + `: the magic fire makes no warmth, it only takes it from other people. Osric listened with his head on one side. "Yes," he said. "That's how he would have put it."` },
  { id: 'cou_sundries', group: 'council', of: 'osric', pri: 1, when: all(won, guilty('chancellor', 'cell')), scene: 'council', title: 'Osric does the sums in his cell',
    text: `Osric, your old chancellor, killed your father, and you locked him up for life. From his cell he keeps the accounts of the house for the poor. They are correct to the last penny. At the very end he always writes down one candle a week. It's the one that he works by, and he wants nobody to say that he hid it.` },
  { id: 'cou_left', group: 'council', of: 'brannoch', pri: 1, when: all(won, guilty('marshal', 'cell')), scene: 'council', title: 'Sir Brannoch goes back to his cell',
    text: `Sir Brannoch, your old marshal, killed your father, and you locked him up for life. On the last night somebody let him out, to help the soldiers with their armour. In the morning he walked back to his cell by himself and asked the jailer to lock it. The door sticks, he told him. You have to lift it a little on the left.` },
  { id: 'cou_dog', group: 'council', of: 'ilse', pri: 1, when: all(won, guilty('whisperer', 'cell')), scene: 'council', title: 'The dog goes to see Ilse',
    text: `Ilse, your old spy, killed your father, and you locked her up for life. On the last night she got out, and put a hot stone in every soldier's pocket. In the morning she was back in her cell. Your dog goes down there every evening now. He sleeps beside her, and comes up again for his breakfast.` },
  { id: 'cou_corner', group: 'council', of: 'traitor', pri: 1, when: all(is('daggers', 'pyre'), has('judged', 'cell')), scene: 'crypt', title: S => `${NAME[T(S)]} at your funeral`,
    text: S => { const w = T(S) === 'whisperer'; return `${NAME[T(S)]} killed your father, and you locked ${w ? `her` : `him`} up, but let ${w ? `her` : `him`} live. After your own death it was two days before anybody thought of the prisoners. ${NAME[T(S)]} was waiting, with a coat on, and asked to be let out for your funeral. They allowed it. ${w ? `She` : `He`} helped to carry your coffin, and then went back to the cell.`; } },
  { id: 'cou_spectacles', group: 'council', of: 'osric', pri: 1, when: all(won, guilty('chancellor', 'block')), scene: 'council', title: 'Osric\'s spectacles',
    text: (S, c) => `Osric, your old chancellor, was beheaded for killing your father. In his last minute he asked if somebody would hold his spectacles, and you did. ` + (you(S, c) ? `You still have them. Once you tried them on. You could read the smallest writing on your desk, and you couldn't see as far as the door.`
  : `After your death a clerk found them in your desk, and asked whose they were. Nobody wanted to tell him. He put them back where they had been, straight against the edge.`) },
  { id: 'cou_voice', group: 'council', of: 'brannoch', pri: 1, when: all(won, guilty('marshal', 'block')), scene: 'field', title: 'Sir Brannoch\'s voice',
    text: `Sir Brannoch, your old marshal, was beheaded for killing your father. A young soldier held on to his sleeve until the end. That soldier trains the new recruits today, and he shouts at them in exactly Sir Brannoch's voice. He doesn't know that he does it. The older soldiers hear it, and none of them has told him.` },
  { id: 'cou_tune', group: 'council', of: 'ilse', pri: 1, when: all(won, guilty('whisperer', 'block')), scene: 'window', title: 'The tune that Ilse hummed',
    text: `Ilse, your old spy, was beheaded for killing your father. She hummed on her way across the yard, and the tune stopped in the middle. Now all the stable boys are whistling it. They don't know where they heard it. Every one of them stops at the same place, and nobody can tell them how it goes on.` },
  { id: 'cou_label', group: 'council', of: 'osric', pri: 1, when: all(good, guilty('chancellor', 'patron'), did('one_more', 'in', 'go')), scene: 'wall', title: 'Osric gives back his spear',
    text: `Osric, your old chancellor, killed your father. You sent him away to the bank that had paid him for it. On the last night he came back, with a spear, and stood on your wall. In the spring he went home. Nobody had told him to go or asked him to stay. He left the spear behind, with a label on it: "Returned, with thanks."` },
  { id: 'cou_mended', group: 'council', of: 'brannoch', pri: 1, when: all(good, guilty('marshal', 'patron'), did('one_more', 'in', 'go')), scene: 'wall', title: 'The weak corner of the wall',
    text: `Sir Brannoch, your old marshal, killed your father, and you sent him away. On the last night he came back to fight for you. Your north wall had always had a weak corner. In the spring he mended it himself, on his bad knee. Then he rode home to his daughter Wenna. It was weeks before anybody noticed what he had done.` },
  { id: 'cou_buttery', group: 'council', of: 'ilse', pri: 1, when: all(good, guilty('whisperer', 'patron'), did('one_more', 'in', 'go')), scene: 'kitchen', title: 'Ilse leaves by the back stairs',
    text: `Ilse, your old spy, killed your father, and you sent her away to Sarn. On the last night she came back to help you. By the morning she had gone again, without a word. Behind your kitchen there is a staircase that nobody ever guards. She must have left that way. It had been swept, and her lantern stood on the last step, still burning.` },
  { id: 'cou_biscuits', group: 'council', of: 'osric', pri: 1, when: all(won, guilty('chancellor', 'patron'), not(did('one_more'))), scene: 'kitchen', title: 'Biscuits for your birthday',
    text: (S, c) => `Osric, your old chancellor, taught you to count, with biscuits. He also killed your father, and you sent him away to the bank that had paid him for it. Every year, on your birthday, a tin of biscuits comes from there, without a card. ` + (you(S, c) ? `You have never eaten one. You have never thrown one away, either.` : `Somebody must have told him that you are dead. He still sends it.`) },
  { id: 'cou_porter', group: 'council', of: 'brannoch', pri: 1, when: all(good, guilty('marshal', 'patron'), not(did('one_more'))), scene: 'field', title: 'The old man at the south gate',
    text: `Sir Brannoch, your old marshal, killed your father, and you sent him away. But his daughter Wenna came to help you on the last night, with sixty riders, and she stayed. She trains your army now. On feast days an old man with a bad knee comes to the south gate. He asks the guard how she is, and goes home again.` },
  { id: 'cou_spoke', group: 'council', of: 'ilse', pri: 1, when: all(won, guilty('whisperer', 'patron'), not(did('one_more'))), scene: 'shrine', title: 'The only thing that Ilse said',
    text: `Ilse, your old spy, killed your father, and you sent her back to the temple in Sarn. She has not said a word to anybody since then, except once. That was on the day when the news of your last night reached them. She wanted to know if somebody was feeding your dog.` },
  { id: 'cou_which', group: 'council', of: 'traitor', pri: 1, when: all(lost, did('he_did_not_fall'), S => !flag(S, 'judged')), scene: 'council', title: 'It was one of these three',
    text: `Your father didn't fall down the stairs. He was pushed, and it was Osric, your chancellor, or Sir Brannoch, your marshal, or Ilse, your spy. You never found out which. One of the three has a house in the south today, with a garden, and gets money from abroad every month. The neighbours think that it is a pension.` },

  { id: 'cou_letters', group: 'council', of: 'brannoch', pri: 1, when: all(won, sits('marshal', 'brannoch'), has('wenna', 'home')), scene: 'kitchen', title: 'Sir Brannoch reads his letters',
    text: `The Queen's family kept Wenna, Sir Brannoch's daughter, as a hostage for twelve years. Your marshal wrote to her three times a month, but nobody gave her the letters. Then you bought her freedom. Now he reads them to her after supper, one every night, with all the voices. There are four hundred. They have got as far as the year when she was eleven.` },
  { id: 'cou_window', group: 'council', of: 'brannoch', pri: 2, when: all(good, sits('marshal', 'brannoch'), has('wenna', 'seen')), scene: 'field', title: 'Three days off every spring',
    text: `Wenna, Sir Brannoch's daughter, was the Queen's hostage from the age of eight. You once rode to the Queen's castle with your old marshal, and he saw Wenna at a high window. Every spring since then he has asked for three days off. He stands at that gate with his hat in his hand until the window opens. Last year she came down.` },
  { id: 'cou_clock', group: 'council', of: 'brannoch', pri: 3, when: all(good, sits('marshal', 'brannoch')), scene: 'field', title: 'Sir Brannoch retires',
    text: `Sir Brannoch, your marshal, has retired. The soldiers gave him a clock. At seven the next morning he was back in the yard, because the young officers were sure to do everything wrong. He is only staying until they have found a new marshal, he says. That was years ago. They have stopped looking for one.` },
  { id: 'cou_blanket', group: 'council', of: 'osric', pri: 2, when: all(candles, sits('chancellor', 'osric')), scene: 'council', title: 'Your share of the cold',
    text: `On the last night every house in the world agreed to take a little of the cold. Osric, your chancellor, worked out how much that is for each person. It's about as bad as losing half a blanket. Then he left out all the children, and worked it out again. It was still about half a blanket. He wrote that down twice, and underlined it.` },
  { id: 'cou_balance', group: 'council', of: 'osric', pri: 2, when: all(quenched, sits('chancellor', 'osric')), scene: 'council', title: 'Osric closes the fire\'s account',
    text: `Osric, your chancellor, had always written the magic fire into his books under "What we own". After your people had put it out, he opened the book again. He crossed the fire out there, and wrote it on the other page, under "What we owe". Then he added everything up. It's the first time, he says, that his books have been right.` },
  { id: 'cou_papers', group: 'council', of: 'osric', pri: 2, when: all(is('kindling'), not(burned), sits('chancellor', 'osric')), scene: 'council', title: 'Osric tidies your desk',
    text: `Osric, your chancellor, taught you to count when you were small, and he could never stand an untidy desk. Since you died, he goes into your room every evening, and pushes the papers on your desk straight against the edge. They were straight yesterday, too. Nobody else ever goes into that room.` },
  { id: 'cou_closed', group: 'council', of: 'osric', pri: 1, when: all(tyrant, sits('chancellor', 'osric')), scene: 'council', title: 'The last number in Osric\'s book',
    text: `Osric, your chancellor, wrote down everything that you ever spent. On the night when you fed the cold ones to the fire, he counted them. In the morning he wrote the number in his book, and drew two lines under it, as one does when an account is closed. He left his keys on top of it, and never came back to work.` },
  { id: 'cou_nothing', group: 'council', of: 'ilse', pri: 2, when: all(good, you, not(burned), sits('whisperer', 'ilse')), scene: 'window', title: 'Ilse has nothing to report',
    text: `Ilse, your spy, came to say that she was sorry. For the whole month she had nothing to tell you. People were asleep, she said, or cooking, or having the same argument as last year. She had written it all down anyway, in case you wanted it. You read it in bed that night. It's the best thing that you have ever read.` },
  { id: 'cou_yours', group: 'council', of: 'ilse', pri: 1, when: all(is('kindling'), not(burned), sits('whisperer', 'ilse')), scene: 'window', title: 'Ilse remembers your voice',
    text: `Ilse, your spy, never forgets anything that she has heard. Since you died, people come and sit with her, because they want to hear you again. She tells them how you said good morning, and what you used to say to your dog. She does it in your voice. The dog always comes in to listen.` },
  { id: 'cou_letoff', group: 'council', of: 'ilse', pri: 1, when: all(tyrant, sits('whisperer', 'ilse')), scene: 'window', title: 'What Ilse can\'t forget',
    text: `Ilse, your spy, never forgets anything. She was on the wall on the night when you fed the cold ones to the fire, and she heard it. One evening she came and asked you how to forget a thing like that. You said that you didn't know. "No," said Ilse. "I thought that you might have found a way."` },
  { id: 'cou_shoes', group: 'council', of: 'thessaly', pri: 1, when: all(won, has('thessaly_burned')), scene: 'hearth', title: 'Thessaly\'s shoes',
    text: `For forty years Mother Thessaly looked after your magic fire. When she learned that strangers had frozen to death for it, she wanted to pay with her own life, and you let her go down to it. She left her shoes on the top step. They are still there, side by side. The stairs are narrow, and everybody walks around them.` },
  { id: 'cou_morning', group: 'council', of: 'thessaly', pri: 1, when: all(tyrant, sits('warden', 'thessaly')), scene: 'hearth', title: 'Thessaly doesn\'t say good morning',
    text: `For forty years Mother Thessaly looked after the magic fire, and every day at breakfast she said good morning to the whole room. On the day after you had fed the cold ones to the fire, she came in as usual. She put her keys down beside your plate. Then she went out, and left the castle. She hadn't said good morning.` },
  { id: 'cou_onions', group: 'council', of: 'thessaly', pri: 1, when: all(good, has('thessaly_healer')), scene: 'shrine', title: 'Thessaly\'s house for the sick',
    text: `Mother Thessaly doesn't heal anybody with magic any more. You gave her a house for the sick, with clean sheets and willow tea. It takes three weeks to get well there, and the sick complain the whole time. When one of them walks home, she writes the name on the wall by the door, and beside it what the cure cost. Mostly it cost onions.` },
  { id: 'cou_stick', group: 'council', of: 'thessaly', pri: 1, when: all(good, has('thessaly_keeps')), scene: 'hearth', title: 'Thessaly still guards the stairs',
    text: (S, c) => `When Mother Thessaly learned what the magic fire does, you made her guard it, so that nobody could use it again. She sat down at the top of the stairs, with a stick across her knees. ` + (quenched(S, c) ? `The fire is out now, and there is only an empty pit down there. She still sits on her chair every day. You never know, she says.`
  : `She is still there. So far she has turned back two holy men from Sarn, a duke, and a man who only wanted to clean the drains.`) },
  { id: 'cou_ninety', group: 'council', of: 'thessaly', pri: 2, when: all(good, sits('warden', 'thessaly')), scene: 'hearth', title: 'Thessaly visits her sister',
    text: `Mother Thessaly looked ninety when she was sixty-one. She always said that the magic fire had done it, and she was proud of it. Last summer she went to see her younger sister at Harrowdale, who has never been near a magic fire in her life. Her sister looks ninety, too. Thessaly didn't speak to anybody for a week.` },
  { id: 'cou_gloves', group: 'council', of: 'ansel', pri: 1, when: all(won, has('ansel_king')), scene: 'crypt', title: 'The gloves on Ansel\'s tomb',
    text: `Brother Ansel, the young priest, gave away his coat and froze to death, so that nobody else had to. You buried him among the kings. People leave gloves on his tomb. By the second winter there were so many that the children began to hand them out at the town gate, to anybody with cold hands. "They're Brother Ansel's," they say. "He won't mind."` },
  { id: 'cou_gap', group: 'council', of: 'ansel', pri: 1, when: all(won, has('ansel_hidden')), scene: 'crypt', title: 'Ansel\'s family name',
    text: `Brother Ansel, the young priest, froze to death, and you had it written down as an accident. Nobody knew his family name, so the clerk left a gap. Two years later a woman came from the village of Reedwick. She was looking for her son, who worked with books and never wrote home. The gap is filled in now.` },
  { id: 'cou_verse', group: 'council', of: 'ansel', pri: 1, when: all(good, has('page_back')), scene: 'snow', title: 'The song about Ansel\'s page',
    text: `Brother Ansel, the young priest, knew an old page by heart. It tells how a king gave away his coat and his shoes, so that nobody else would freeze. Ansel did the same, and died in the snow. A kitchen boy made a song of it, and today every village sings it on the longest night. One verse is about drains, because Ansel liked them.` },
  { id: 'cou_hook', group: 'council', of: 'ansel', pri: 1, when: all(good, has('ansel_went')), scene: 'snow', title: 'The coat at the north gate',
    text: `On the longest night Brother Ansel, the young priest, gave his coat to the night porter and walked out into the snow. He died, and nobody else froze that night. The porter wore the coat until spring. Now it hangs on a hook at the north gate. Every year, on the longest night, whoever has to guard the gate puts it on.` },
  { id: 'cou_drain', group: 'council', of: 'ansel', pri: 1, when: all(quenched, sits('warden', 'ansel')), scene: 'ashes', title: 'What was under the fire',
    text: `Brother Ansel, the young priest, looked after your magic fire, but what he really loved was drains. When the fire was out, he had himself let down into the empty pit on a rope. He didn't come up for six hours. At the bottom there is a drain that was built by the first kings. Nobody had ever seen him so happy.` },
  { id: 'cou_volume', group: 'council', of: 'ansel', pri: 2, when: all(woke, sits('warden', 'ansel')), scene: 'hearth', title: 'Ansel reads to the fire',
    text: `Brother Ansel, the young priest, looks after the magic fire. He has always read to it in the evening, because it doesn't like to be alone. Now he is writing his own history of drains, and the fire hears a chapter every night. He has got to volume seven. Nobody asks the fire for miracles any more. It burns low, and seems to listen.` },
  { id: 'cou_goat', group: 'council', of: 'mara', pri: 2, when: all(good, sits('chancellor', 'mara')), scene: 'council', title: 'The goat with a pension',
    text: `Mara Quill, your chancellor, once found a goat in your books that had been paid a pension since your grandfather's time. It has died now, of old age. Mara looked through the old papers again. Your grandfather had put money aside for the goat's funeral, too, and nobody had touched it in all those years. It was enough for the funeral, and for a school.` },
  { id: 'cou_nolaugh', group: 'council', of: 'mara', pri: 1, when: all(tyrant, sits('chancellor', 'mara')), scene: 'council', title: 'Mara Quill has stopped laughing',
    text: `Mara Quill, your chancellor, used to laugh out loud whenever she found a mistake in the books. You could hear it through two walls. On the last night she counted the cold ones, and in the morning she wrote down that there were none left. Her books are perfect now, and it's very quiet in the treasury. She hasn't laughed since.` },
  { id: 'cou_contract', group: 'council', of: 'corwin', pri: 1, when: all(good, sits('marshal', 'corwin')), scene: 'field', title: 'Red Corwin\'s new contract',
    text: (S, c) => `Red Corwin, your marshal, fought for money, and never a day longer than his contract said. It ran out at noon, just before the last night, and he stayed anyway. In the spring he wrote a new contract, and this one has no last day. ` + (you(S, c) ? `"Don't think that it's because I like you," he said. "I ran out of paper."` : `You weren't there any more to sign it. So he signed it twice, once for you.`) },
  { id: 'cou_notice', group: 'council', of: 'corwin', pri: 1, when: all(tyrant, sits('marshal', 'corwin')), scene: 'field', title: 'Red Corwin sends the money back',
    text: `Red Corwin, your marshal, had fought for eleven rulers before you, and always for money. He stood on the wall on the night when you fed the cold ones to the fire. In the morning you got a letter from him. He was leaving, it said. All the money from his last month lay beside it. He had never given money back to anybody before.` },
  { id: 'cou_soup', group: 'council', of: 'tansy', pri: 2, when: all(good, sits('whisperer', 'tansy')), scene: 'kitchen', title: 'Tansy still brings the soup',
    text: `Tansy was a kitchen maid, and you made her your spy, because nobody ever looks at the girl who brings the soup. That doesn't work any more. Every ambassador knows who she is now, and stops talking when she comes in. She brings the soup all the same. They stop in the middle of a word, and that word, she says, tells her a lot.` },
  { id: 'cou_tastes', group: 'council', of: 'tansy', pri: 1, when: all(tyrant, sits('whisperer', 'tansy')), scene: 'kitchen', title: 'Tansy tastes your soup',
    text: `Tansy, your spy, still brings your soup, as she did when she was a kitchen maid. But since the night when you fed the cold ones to the fire, she eats the first spoonful herself, in front of you. You never asked her to. "I want you to know that it isn't poisoned," she says. "I did think about it."` },

  // ------------------------------------------------ people: the ones whose names you nearly didn't ask
  { id: 'ppl_middle', group: 'people', pri: 1, when: woke, scene: 'field', title: 'The wall and the wedding',
    text: (S, c) => `Among the cold ones were a man with a load of bricks and a whole wedding party. They had all frozen on one day, twenty years ago. Now they live again. The man has finished his wall. ` +
  (c.ending === 'kindling' && !(home(S) && bond(S) >= 3) && !burned(S, c) ? `He did it in the hat that you gave him on the last night. ` : `It took him one afternoon. `) + `The wedding was held on Saturday. "You're twenty years late," said the bride's mother.` },
  { id: 'ppl_mother', group: 'people', pri: 1, when: all(woke, there('dravane'), S => !!flag(S, 'seraphine_told') || chose(S, 'dark_rings') === 'her', not(has('seraphine', 'failed'))), scene: 'drake', title: 'The Queen finds her mother',
    text: `When Queen Seraphine was ten, her mother flew the dragon north, and only the dragon came home. Now the cold ones are alive again, and her mother is among them, not a day older. The dragon found her first, and laid his head at her feet. Mother and daughter are almost the same age now. They talked on the roof until morning.` },
  { id: 'ppl_buckets', group: 'people', pri: 1, when: quenched, scene: 'ashes', title: 'The buckets along the edge',
    text: S => `Hundreds of people carried water all night to put out the magic fire. Afterwards they stacked their buckets along the edge of the pit, and wrote their names on the wall. ` +
  (flag(S, 'solmere_read') ? `You had seen such a wall before, in Solmere, where people once did the same. There they asked to be forgiven. ` : `Some couldn't write, and drew a cross. `) + `Here, under the last name, somebody has written: "Please don't light it again."` },
  { id: 'ppl_wick', group: 'people', pri: 1, when: all(woke, has('wick', 'lost')), scene: 'kitchen', title: 'Wick hears how the story ends',
    text: S => `Wick, the kitchen boy, had the red sleep. One night he walked away north, in the middle of a story about a goose. Now the cold ones are alive again, and he is home, still in his nightshirt. ` +
  (flag(S, 'buckle_gone') ? `Buckle, who had gone after him with a warm coat, came in behind him. ` : `He asked who had been washing the pots so badly. `) + `Cook told him how the story ends. "I'd guessed that," said Wick.` },
  { id: 'ppl_wick2', group: 'people', pri: 1, when: all(quenched, has('wick', 'lost')), scene: 'kitchen', title: 'Cook tells Wick the end',
    text: `Wick, the kitchen boy, had the red sleep. One night he walked away north, in the middle of a story about a goose. When the magic fire was out, they found him dead on the kitchen step, leaning against the door. He had almost got home. Cook carried him in by herself. Then she told him the whole story, to the end.` },
  { id: 'ppl_pask', group: 'people', pri: 1, when: all(woke, has('pask_cold')), scene: 'window', title: 'Old Pask is on his ladder',
    text: `Old Pask lit the lamp in your north window every night. He froze to death when you used the magic fire to wake the kitchen boy, and then he walked with the cold ones. Now they are alive again. In the morning Pask stood on his ladder with the oil can. "Write it in the book," he said. "I haven't missed one night."` },
  { id: 'ppl_shoe', group: 'people', pri: 1, when: all(woke, has('one_shoe')), scene: 'hall', title: 'The archer and the other shoe',
    text: `One of your archers had a wife among the cold ones. You let him go to her, and he got one shoe onto her foot. He kept the other inside his coat. Now the cold ones are alive again. He found her at the door of your hall, standing on one leg. "You took your time," she said. The shoe was still warm.` },
  { id: 'ppl_shoe2', group: 'people', pri: 1, when: all(quenched, has('one_shoe')), scene: 'hall', title: 'The archer and the other shoe',
    text: `One of your archers had a wife among the cold ones. You let him go to her, and he got one shoe onto her foot. He kept the other inside his coat. When the magic fire went out, she sat down by your hall door and was dead for good. He put the other shoe on her, and sat with her until morning.` },
  { id: 'ppl_shoe3', group: 'people', pri: 1, when: all(tyrant, has('one_shoe')), scene: 'hall', title: 'The archer has both shoes',
    text: `One of your archers had a wife among the cold ones. You let him go to her, and he got one shoe onto her foot. He kept the other inside his coat. Then you burned all the cold ones in one night. In the morning he looked for her where she had stood, and found only the shoe. He keeps the pair on a shelf.` },
  { id: 'ppl_laces', group: 'people', pri: 1, when: all(woke, did('wrong_way', 'post')), scene: 'wall', title: 'The shoes on the wall',
    text: `One of your archers wanted to take shoes to his wife, who walked with the cold ones. You sent him back to his post. So he hung the shoes on the outside of the wall. Now the cold ones are alive again. He found her in line for soup, with the shoes on. "I thought they looked like mine," she said.` },
  { id: 'ppl_laces2', group: 'people', pri: 1, when: all(quenched, did('wrong_way', 'post')), scene: 'wall', title: 'The shoes on the wall',
    text: `One of your archers wanted to take shoes to his wife, who walked with the cold ones. You sent him back to his post. So he hung the shoes on the outside of the wall. When the magic fire went out, all the cold ones sat down and died. She was sitting below his post. She had one shoe on, and held the other.` },
  { id: 'ppl_amos', group: 'people', pri: 1, when: all(candles, home, did('what_did_you_get', 'tell'), has('liora_fire')), scene: 'hall', title: 'The man from Skelby',
    text: `The magic fire healed your sister Liora, and four people from one family in Skelby froze to death for it. Liora asked the father his name, and he refused to tell her. Now the cold ones are alive again. One of his four has come back, a girl of ten, and he brought her to meet Liora. "My name is Amos," he said.` },
  { id: 'ppl_aired', group: 'people', pri: 1, when: all(woke, did('what_did_you_get', 'land')), scene: 'village', title: 'The houses at Skelby',
    text: `The magic fire killed the whole village of Skelby, except one man. He stayed there alone, mended the roofs with your money, and slept in a different house every night. Now the cold ones are alive again. One of his own family came up the road in the last snow, and looked into every house. "You've kept them nice," she said.` },
  { id: 'ppl_bell', group: 'people', pri: 1, when: all(quenched, did('what_did_you_get', 'land')), scene: 'farm', title: 'Skelby has a school again',
    text: `The magic fire killed the whole village of Skelby, except one man. He stayed there alone, and mended the roofs with your money. After the last winter he wrote to your castle. He had a village full of good houses, he said. Did anybody need one? Fourteen families live there now, and there is a school. Every morning he rings the bell for it.` },
  { id: 'ppl_square', group: 'people', pri: 1, when: all(won, has('square_boy')), scene: 'farm', title: 'The boy who was healed',
    text: `The holy fire in Sarn healed a small boy, and a stranger froze to death for it. The boy's mother asked you who it was, but nobody knows. When the boy was eleven, she told him. He walked around the pond all afternoon. He has never found out who died for him. So he is polite to everybody, in case it was somebody they loved.` },
  { id: 'ppl_mill', group: 'people', pri: 1, when: all(good, did('one_more', 'go'), S => lastOne(S) === 'miller'), scene: 'farm', title: 'The new mill at Quernside',
    text: `In your first war your riders burned down the mill at Quernside. On the last night the miller came to help you anyway. So you promised him a new one: you wrote "One mill" on his hand, and signed it. Now it is standing, and the same words are painted over the door. He didn't wash that hand until the painter had copied it.` },
  { id: 'ppl_supper', group: 'people', pri: 1, when: all(good, did('two_hundred')), scene: 'snow', title: 'Two hundred and six suppers',
    text: `Two hundred and six people died when the cold ones took Lastlight, your fort in the north. The last page of the watch book names them all, and what each of them had for supper. Once a year it is read aloud in the castle yard. When it comes to a man called Stott, the whole yard shouts: "Four helpings!"` },
  { id: 'ppl_herald', group: 'people', pri: 1, when: did('one_herald', 'stay'), scene: 'hall', title: 'The messenger learns to shout',
    text: `Two brothers were messengers in the war between Queen Seraphine and the holy city of Sarn, one for each side. Only one lived, and you gave him a place with you. His dead brother had always done the shouting, and he had only nodded. Now he has learned to shout. He practises early, when he thinks that he's alone. First he shouts. Then he nods.` },
  { id: 'ppl_coats', group: 'people', pri: 2, when: did('one_herald', 'peg'), scene: 'hall', title: 'His brother\'s coat',
    text: `Two brothers were messengers in the war between Queen Seraphine and the holy city of Sarn, one for each side. Only one lived. He didn't know what to do with his brother's coat, so you hung it up next to yours. Every midwinter he came, tried it on, and hung it back. This year he tried it on and wore it home.` },
  { id: 'ppl_prue_well', group: 'people', pri: 1, when: all(is('candles', 'quenched'), you, has('prue_praised')), scene: 'hearth', title: 'Prue finds out the truth',
    text: `Prue, who tended the magic fire, believed that it took years from her own life. She proudly showed you her first white hair. You knew that the fire kills strangers instead, but you only said, "Well done." In the end she heard the truth from a cart driver. She laid the hair on your desk. "You said well done," said Prue, and went out.` },
  { id: 'ppl_prue_hair', group: 'people', pri: 2, when: all(is('candles', 'quenched'), you, has('prue_books')), scene: 'window', title: 'Prue finds another white hair',
    text: `Prue, who tended the magic fire, was proud of her first white hair. She thought that the fire took years from her own life. You knew that it kills strangers instead. But you only gave her other work, and didn't say why. Now everybody knows. Prue has found another white hair, years after she left the fire. "So it was only hair," she told you.` },
  { id: 'ppl_prue_sits', group: 'people', pri: 2, when: all(good, has('prue_knows')), scene: 'kitchen', title: 'Prue still gets up early',
    text: `Prue tended the magic fire every morning, and thought that it took years from her own life. Then you told her the truth: it took the lives of strangers. She still gets up in the dark. But now she goes to the house for the poor, and sits with anybody who can't sleep. "I've had a lot of practice at sitting," says Prue.` },
  { id: 'ppl_nan', group: 'people', pri: 2, when: all(woke, did('own_eyes')), scene: 'farm', title: 'The rider\'s grandmother comes home',
    text: `When you rode out to see the cold ones, a young rider saw his grandmother among them, in her good shawl. Now they are alive again, and she is home. First she asked who had been feeding her geese. He had, every morning, and every morning they had bitten him. He hates geese. There are two more of them than when she left.` },
  { id: 'ppl_wood', group: 'people', pri: 1, when: all(good, has('buckle_asked'), not(has('buckle_gone'))), scene: 'kitchen', title: 'Buckle remembers the firewood',
    text: (S, c) => `Buckle came to your kitchen as one of the cold ones, and grew warm there. He knew that he had been carrying something when he froze. Now he remembers: it was firewood for the King of Eskarne. ` +
  (woke(S, c) ? `In spring he walked north with an armful of wood, and knocked at the King's door. ` : `The old hermit in your stable was that king. So Buckle took an armful of wood there, and knocked. `) + `"I'm sorry for the delay," he said.` },
  { id: 'ppl_eggs', group: 'people', pri: 2, when: all(good, did('cooks_thursday')), scene: 'kitchen', title: 'Cook\'s husband brings the eggs',
    text: `In the last winter Cook married the man who had been bringing her eggs for twenty-six years. Now he lives with her in the castle kitchen. But every morning he takes his basket, goes out by the front door, walks all the way around the castle, and knocks at the kitchen door. "Eggs," he says. Cook lets him in.` },
  { id: 'ppl_hal', group: 'people', pri: 2, when: all(good, has('hal')), scene: 'wall', title: 'Hal at the north gate',
    text: `Six of your lords wanted to lock you out, and paid a boy called Hal to shut the gate. You asked him if he would. "I don't know yet," he said. On the last night Hal lay down across the open gate, so that nobody could shut it. In the morning he was still there, asleep. He had only been thinking, he said.` },
  { id: 'ppl_knives', group: 'people', pri: 2, when: has('pantry_man'), scene: 'kitchen', title: 'The killer who stayed to cook',
    text: `A man once hid in your pantry to kill you, because your enemies had taken his little boy. You got the boy back, and the man became a cook. The boy goes to school now. He tells everybody there that his father used to work with knives. His father still does. Nobody chops an onion faster.` },
  { id: 'ppl_thieves', group: 'people', pri: 2, when: all(good, did('the_song')), scene: 'village', title: 'One more verse for your song',
    text: `There was a song about you that everybody in the market sang. It had sixteen verses and a good tune. Since the last night it has one more, about how the cold ones came to your gate, and what happened then. The new verse doesn't rhyme, and it's too long for the tune. But it's the only one that everybody knows by heart.` },
  { id: 'ppl_sheep', group: 'people', pri: 2, when: all(good, did('no_one_came')), scene: 'snow', title: 'The last shape on the hill',
    text: `One night every winter your father stood guard at Lastlight, the fort in the north, and waited for your mother. In the watch book he always wrote: "No one came." The guards still write in that book, but it's dull now. The last good line is from the first winter without cold ones: "Shape on the hill. It was a sheep. Brought it in."` },
  { id: 'ppl_lettuce', group: 'people', pri: 2, when: all(good, has('girls', 'helmets')), scene: 'farm', title: 'Lettuce in forty helmets',
    text: `Before the last battle forty girls of about fourteen wanted to fight, and you took them. The blacksmith made them forty small helmets in one night, and put something soft in every one. Nobody needs the helmets any more. They stand upside down in the garden of the house for the poor, full of earth, and lettuce grows in them.` },
  { id: 'ppl_flour', group: 'people', pri: 2, when: all(good, has('girls', 'flour')), scene: 'feast', title: 'Forty grandfathers at dinner',
    text: `Before the last battle you sent forty girls home, because they were too young to fight. They put flour in their hair until it was white, came back, and signed up as old men. They are grown women now. Once a year they have dinner together at Harrowdale, with flour on their heads, and call each other Grandfather. Their husbands have to stay at home.` },
  { id: 'ppl_ducks', group: 'people', pri: 2, when: all(good, has('girls', 'ditch')), scene: 'farm', title: 'The ditch around the town',
    text: `Seven hundred old people and girls came to fight in the last winter. You let them dig a ditch around the town instead. Today there is water in it, and ducks. On summer evenings the same people still sit along the edge with their feet in, and look north. There is nothing to see there any more. That's what they like about it.` },
  { id: 'ppl_rules', group: 'people', pri: 2, when: all(good, has('children', 'home')), scene: 'farm', title: 'The game behind the doors',
    text: `On the last night the children of your town stayed with their mothers, behind locked doors. To keep them quiet, somebody made up a game. You sit in the dark, you don't make a sound, and you hold on tight to whoever is next to you. Children still play it today. Nobody has ever found out how you win.` },
  { id: 'ppl_kings', group: 'people', pri: 3, when: all(good, has('children', 'crypt')), scene: 'crypt', title: 'Good night to all the kings',
    text: `In the last winter you hid the children of your town under the castle, and they slept in rows between the tombs of the old kings. They learned all the names. One small girl still goes down there every evening before bed. She says good night to each king in turn, from the very first one to your father.` },
  { id: 'ppl_ladder', group: 'people', pri: 2, when: all(good, has('wick', 'woke')), scene: 'window', title: 'Wick still lights the lamp',
    text: `You woke Wick, the kitchen boy, with the magic fire, and old Pask, who lit the lamp in the north window, froze to death for it. Since then Wick has done Pask's work. Every night he climbs the ladder and lights the lamp. He is so tall now that he could reach it from the floor. He still climbs the ladder.` },
  { id: 'ppl_lent', group: 'people', pri: 2, when: all(good, has('doors_in')), scene: 'wall', title: 'The door that they left you',
    text: `When the mist took Harrowdale, its people came to you with nothing but their front doors. You let them in, and they hung the doors along your south wall. Now they have gone home, and taken their doors with them. But they left you one. It is shut, and there is only stone behind it. People still knock on it as they go past.` },
  { id: 'ppl_red', group: 'people', pri: 2, when: quenched, scene: 'field', title: 'The man with the bricks',
    text: `When the magic fire went out, all the cold ones sat down in the snow and died. One of them had been carrying a load of bricks for twenty years. He sat by your south wall, with his bricks beside him in a neat pile. Hob the mason built them into the wall at that place. They are a slightly different red.` },
  { id: 'ppl_forge', group: 'people', pri: 2, when: has('bellows_boy'), scene: 'farm', title: 'The smith at Harrowdale',
    text: `In your first war a boy of sixteen rode with the Baron's men when they burned the forge at Harrowdale. The old smith died in it. You took the boy to the widow, and she put him to work. Now he is the smith, and the forge is his. Once he asked her if he could go home. "You always could," she said. He stayed.` },
  { id: 'ppl_turnips', group: 'people', pri: 2, when: has('corwin_farmer'), scene: 'farm', title: 'Second prize for turnips',
    text: `You gave land to Red Corwin and his two hundred mercenaries, and ate the first turnip that they ever grew. It was terrible. They have improved. Every year Corwin shows his turnips at the fair, and wins second prize. On the night before, his men always surround the judge's house. It's only habit, he says. He has never won first prize.` },
  { id: 'ppl_buttons', group: 'people', pri: 3, when: all(good, has('piers_stayed')), scene: 'kitchen', title: 'The sergeant who loses at cards',
    text: `Sergeant Piers was the Baron's man. He lost to you at cards, and came over to your side with a hundred soldiers. He still plays, but only for buttons, and he still loses. Everybody who spent the last winter in your castle has won one from him. That is how you can recognize them. One button on their coat doesn't match.` },
  { id: 'ppl_buttons2', group: 'people', pri: 2, when: has('piers_coat'), scene: 'kitchen', title: 'Eight buttons for Sergeant Piers',
    text: (S, c) => `You once won a coat at cards from Sergeant Piers, one of the Baron's men. Later you gave it back to him, but you had cut off the buttons, and forgotten where they were. ` +
  (you(S, c) ? `Years later you found all eight in an old pocket, and sent them to him.` : `After your death somebody found all eight in your winter coat, and sent them to him.`) + ` Piers sent them back the same day. He had lost them fairly, he wrote.` },
  { id: 'ppl_fourpence', group: 'people', pri: 3, when: did('bridge_won', 'give'), scene: 'field', title: 'Four pennies on Harrow bridge',
    text: `After your first battle, on Harrow bridge, you gave the farmers back the toll that the Baron had taken from them. Four pennies were left over, because somebody had taken less than his share. They are still lying on the bridge, in a saucer, in case he comes back for them. Nobody has ever touched them. One morning there were five.` },

  // ------------------------------------------------ north: the hermit, and whoever comes to the last hill
  { id: 'nor_home', group: 'north', when: woke, scene: 'ruin', title: 'The caretaker of Eskarne',
    text: `Many of the people who woke up that night came from Eskarne, the frozen kingdom in the north. They have gone home, and are mending their roofs. The old hermit went with them. He knows where everything is, so they think that he used to be the caretaker. He was their king. He hasn't told them.` },
  { id: 'nor_names', group: 'north', when: quenched, scene: 'snow', title: 'The hermit knew all the names',
    text: `In the morning thousands of the dead were sitting in the snow around your castle. They would never stand up again. Most of them had been the old hermit's people, when he was a king. He went from one to the next with a lantern, and said every name out loud. It took him two days. He didn't have to ask for a single one.` },
  { id: 'nor_light', group: 'north', when: tyrant, scene: 'snow', title: 'The hermit rides home',
    text: `For twenty years the old hermit had walked behind the cold ones, his own people, so that none of them should be alone. On the night when you gave them all to the fire, he didn't say a word. He saddled a horse and rode home to the north, where nobody was left. He didn't need a lantern. The sky was bright enough.` },
  { id: 'nor_beds', group: 'north', when: is('ash'), scene: 'window', title: 'Two beds upstairs',
    text: `The dead didn't stay in your castle. By spring they had gone again, and all the doors stood open. Nothing was broken, and nothing was missing. Only one thing was different. Upstairs, in the room where you and Liora had slept when you were small, somebody had made both beds and folded back the blankets.` },
  { id: 'nor_famine', group: 'north', when: is('famine'), scene: 'window', title: 'One light in an empty city',
    text: S => (lampLit(S) ? `When everybody had gone, you went on lighting the lamp ${lampAt(S)} every evening. It was the only light in the whole city. ` : `You had once had the lamp in the north window taken away, to save oil. When everybody had gone, you lit it again yourself, so that the castle wasn't so dark. `) +
      `On the night when the first snow fell, ` + (knowsHer(S) ? `your mother` : `somebody without any shoes on`) + ` stood under it, and looked up. You ran down all the stairs, and opened the door.` },
  { id: 'nor_known', group: 'north', when: all(lost, knowsHer, lampLit), scene: 'window', title: 'Your mother and the lamp',
    text: S => `The people who rule now don't know what the lamp ${lampAt(S)} is for. They light it every night all the same, in case it's an old custom. And every winter, when the first snow falls, your mother comes back to the last hill and looks at it. She has no way of knowing that it isn't you who lights it.` },
  { id: 'nor_dark', group: 'north', when: all(lost, knowsHer), scene: 'snow', title: 'Your mother on the last hill',
    text: `Your mother still comes back every winter, when the first snow falls. There is no lamp in the north window any more. But she stands on the last hill all night, and looks at the place where it used to be. In the morning there are two bare spots in the snow up there, side by side. They are the shape of her feet.` },
  { id: 'nor_feet', group: 'north', when: all(lost, lampLit), scene: 'window', title: 'Footprints in the snow',
    text: S => `Somebody still lights the lamp ${lampAt(S)} every night, though nobody has told them to. And every winter, on the morning after the first snow, there are footprints under it. They come from the north, and go back there. They are small, and whoever made them wore no shoes. Nobody has ever found out who it is.` },
  { id: 'nor_trodden', group: 'north', when: lost, scene: 'window', title: 'Who stood under the window?',
    text: `One morning in the middle of winter, the snow under the north window of your castle was trampled flat. Somebody had stood there all night, without any shoes on. "There used to be a lamp up there," said the night porter. You had had it taken away, at the beginning of your reign. Nobody ever found out who had come to look for it.` },

  // ------------------------------------------------ liora
  { id: 'lio_candles', group: 'liora', when: all(candles, home), scene: 'village', title: 'Liora never brings her cloak home',
    text: `It was your sister Liora's idea that nobody should spend the coldest night of the year alone. If everybody has to be a little cold, she said, they can be cold in the same room. Every winter she sits with a different family, and every winter she gives somebody her cloak. Then your mother puts a blanket around her, and they walk home together.` },
  { id: 'lio_gone', group: 'liora', when: all(candles, S => !!S.liora && S.liora.role === 'dead'), scene: 'kitchen', title: 'Telling your mother about Liora',
    text: `Your sister Liora had died before your mother came home. You had thought for a long time about how you would say it, and then you said it badly. Your mother wanted to know what Liora had been like. So you began at the beginning, with the hat that she always wore. You were still talking when it got light.` },
  { id: 'lio_burned', group: 'liora', when: burned, scene: 'window', title: 'Your sister\'s room',
    text: `Your sister Liora gave her life for the cold ones, in your place. Her room is just as she left it, and it's a terrible mess. She had the only key to the house for the poor, and nobody has ever found it. So that door can't be locked any more. It has been open, day and night, ever since.` },
  { id: 'lio_boots', group: 'liora', when: all(is('kindling'), home, S => bond(S) >= 3), scene: 'kitchen', title: 'Your boots by the kitchen door',
    text: S => `You took off your boots on the last night, and died in the snow, so that your sister Liora didn't have to. Liora found the boots. They stand by the kitchen door now, next to hers. ` + (chose(S, 'walnuts_2') === 'truth' ? `She once told you that she slept with her boots on, ever since your mother died, in case something happened. She doesn't do that any more.` : `There is still mud on them. Cook wanted to clean them once, and Liora wouldn't let her.`) },
  { id: 'lio_hat', group: 'liora', when: all(is('kindling'), home), scene: 'hall', title: 'The man who has your hat',
    text: `Among the cold ones was a man with bricks, who still wanted to finish his wall. On the last night you gave him your hat, and then you died in the snow for all of them. In the spring he came to give it back. Your sister Liora told him to keep it. She can see it from her window while he builds.` },
  { id: 'lio_woke', group: 'liora', when: all(quenched, home, has('liora_fire'), cure), scene: 'kitchen', title: 'You nurse your sister',
    text: `The magic fire had once cured Liora of the red sleep. On the night you put it out, she fell asleep again. But now you knew what helps: a warm kitchen, soup, and somebody who never stops talking. You talked to her for weeks, until your voice was gone. Then she opened her eyes. "You told the goose story all wrong," she said.` },
  { id: 'lio_slept', group: 'liora', when: all(quenched, home, has('liora_fire')), scene: 'window', title: 'Liora falls asleep again',
    text: `The magic fire had once cured your sister Liora of the red sleep. On the night you put it out, she fell asleep again, with her boots on. Nobody knew how to wake her. She had red cheeks, and looked healthier than all of you. On the ninth day she died. Now there was only one person left whom that fire had cured: you.` },
  { id: 'lio_winning', group: 'liora', when: all(quenched, home), scene: 'kitchen', title: 'Liora wins all the walnuts',
    text: `In the coldest weeks of the year your sister Liora keeps the house for the poor open all night. Nobody should have to be alone then, she says. She sits there herself until morning, and plays the game with the walnuts against anybody who comes in. The poor have begun to complain. They have never won.` },
  { id: 'lio_left', group: 'liora', when: all(tyrant, S => !!S.liora && S.liora.role !== 'dead'), scene: 'kitchen', title: 'Liora takes the walnut bowl',
    text: S => `You burned all the cold ones on the last night, and your mother was one of them. ` + (home(S)
      ? `Your sister Liora left before it was light, on foot, and has never written. She took only the old bowl of walnuts that you two used to play with in the kitchen. You have had a new bowl made, out of silver. It is always full.`
      : S.liora && S.liora.role === 'wed'
        ? `Until then your sister Liora had written to you every week from her husband's house. One more letter came. There was nothing in it but five walnuts, from the game that you used to play in the kitchen. Nothing has come since.`
        : `Your sister Liora had left you long before that. A month later she came to the kitchen door, and asked Cook for the old bowl of walnuts that you two used to play with. Cook told you only when she was gone.`) },
  { id: 'lio_wed', group: 'liora', when: all(won, S => !!S.liora && S.liora.role === 'wed'), scene: 'window', title: 'The walnuts in Liora\'s letters',
    text: (S, c) => `You sent your sister Liora away, to marry into another great house. ` + (you(S, c)
      ? `She writes every week, and there are always one, two or three walnuts in the letter. That is your old kitchen game: you take turns, and whoever gets the last walnut has to pay. This game has lasted two years. You have counted, and you are going to lose.`
      : `She wrote to you every week, and always put in a walnut, from the game that you used to play in the kitchen. After your death she came to your grave. She put down five walnuts in a row, took one herself, and waited a while, because it was your turn.`) },
  { id: 'lio_ash', group: 'liora', when: all(is('ash'), home), scene: 'harbour', title: 'The bread at Reedwick',
    text: S => `On the night when your city was lost, your sister Liora led eleven hundred people out through the south gate, in their nightshirts. ` + (shutIn(S) ? `The enemy army outside moved its carts aside and let them through. ` : ``) + `There was bread waiting at Reedwick, she told them, only a few miles further. She had made that up. But she had sent a rider ahead, and when they got there, the whole village was baking.` },
  { id: 'lio_rising', group: 'liora', when: all(is('rising'), home), scene: 'village', title: 'Who paid for the poor',
    text: `When your people threw you out, your sister Liora walked with you as far as the gate. Then she went back to her house for the poor, and ran it for two more years. Only then did somebody ask where the money came from. She had been selling the silver from your castle. She had started with the spoons.` },
  { id: 'lio_front', group: 'liora', when: all(is('rising'), S => !!S.liora && S.liora.role === 'rebel'), scene: 'farm', title: 'Liora doesn\'t want your crown',
    text: `Your sister Liora led the people who threw you out. They offered her your crown, and she said no. They ask her again every spring. She does all the work already, she says, so why would she need a crown? On her kitchen table is the old walnut game that you never finished. Five walnuts are left, and it's your turn.` },
  { id: 'lio_daggers', group: 'liora', when: all(is('daggers'), home), scene: 'council', title: 'Liora asks for a list',
    text: `On the same night when the seven lords killed you, they went upstairs and offered your crown to your sister Liora. There was still blood on their sleeves. She was very polite. Could she have a list of everybody who had helped, she asked, so that she could thank each of them? They wrote it out for her, and signed it.` },
  { id: 'lio_pyre', group: 'liora', when: all(is('pyre'), home), scene: 'shrine', title: 'Liora learns their faces',
    text: `When the believers burned you, they expected your sister Liora to scream. She stood in the front row and didn't make a sound. She wasn't even looking at the fire. She had turned around, and was looking at the people, one face after another, until she knew them all by heart. Many of them have moved to other towns since then.` },
  { id: 'lio_bank', group: 'liora', when: all(is('bankrupt'), home), scene: 'council', title: 'Liora works for the bank',
    text: `The bank took your kingdom, and your sister Liora asked the bank for a job. She started at the front desk, and has been promoted three times. They think that she is wonderful. Every month a small sum is missing, and nobody can find out why. Liora's house for the poor has a new roof.` },
  { id: 'lio_famine', group: 'liora', when: all(is('famine'), home), scene: 'kitchen', title: 'What Liora left in the pantry',
    text: `When there was no food left, your sister Liora took the last children south. You stayed behind, alone. One evening, when you were really hungry, you looked under an old plate in the pantry. She had hidden her own share there for you: half a loaf of bread, and five walnuts in a row, as in the game you always played.` },
  { id: 'lio_conquered', group: 'liora', when: all(is('conquered'), home), scene: 'hall', title: 'Three husbands for Liora',
    text: `The new masters of your castle want to find a husband for your sister Liora, so that she makes no more trouble. Three men have come to meet her so far, all of them calm and sensible. The first one left after an hour. The second one left by the window. The third has become a monk. She packed him sandwiches for the journey.` },
  { id: 'lio_road', group: 'liora', when: all(lost, S => !!S.liora && S.liora.role === 'rebel'), scene: 'snow', title: 'Liora comes as far as the hill',
    text: `Your sister Liora had left you, because she couldn't stand how you ruled. When a carter told her how it had ended for you, she took a pony and rode all night. She stopped on the last hill, where you can see the castle. She sat there on the pony all day, and looked for your window, until it was dark. Then she rode back.` },

  // ------------------------------------------------ mother
  { id: 'mot_off', group: 'mother', when: woke, scene: 'crypt', title: 'Your mother visits your father',
    text: (S, c) => (candles(S, c) || burned(S, c) ? `You took your mother down to your father's tomb.` : home(S) ? `Liora took your mother down to your father's tomb.` : `Cook took your mother down to your father's tomb.`) +
      ` She read the letter that he had left there, asked for a pencil, and crossed out the part about the barley. Then she wanted to be alone with him. She had had twenty years to think about it, and now she told him off. Everybody upstairs could hear it.` },
  { id: 'mot_lamp', group: 'mother', when: quenched, scene: 'crypt', title: 'Nine nights of oil',
    text: `For twenty years there was nobody in your mother's tomb. Now she is lying in it. Hob the mason closed the stone himself, and wouldn't take any money for it. They had wrapped her in the shawl that had waited there for her. Beside her they had put a lamp, and lit it, with enough oil for nine nights.` },
  { id: 'mot_slab', group: 'mother', when: tyrant, scene: 'crypt', title: 'The empty tomb',
    text: `Your mother's tomb was still open, and there was nothing left of her to put in it. Hob the mason came to you, with his hat in his hands, and asked what he should do. You told him to close it again. "Yes, {grace}," said Hob. He didn't go. "Should I put anything in it first?" he asked.` },

  // ------------------------------------------------ ruler: the last page
  { id: 'rul_candles', group: 'ruler', when: all(candles, home), scene: 'kitchen', title: 'That left five',
    text: S => `Your mother didn't want to talk about the snow. She wanted to know what had become of your pony, who cut your hair, and if you were eating enough. ` + (flag(S, 'called_her') ? `"I heard you call," she said, and that was all. ` : ``) +
      `After supper the three of you sat down in the kitchen with the walnuts. You take one, two or three, and whoever takes the last one pays. Your mother counted them, and took two. That left five. It was Liora's turn.` },
  { id: 'rul_candles2', group: 'ruler', when: candles, scene: 'kitchen', title: 'That left five',
    text: S => `Your mother didn't want to talk about the snow. She wanted to know what had become of your pony, who cut your hair, and if you were eating enough. ` + (flag(S, 'called_her') ? `"I heard you call," she said, and that was all. ` : ``) +
      `After supper the two of you played the game with the walnuts, the one that Liora always won. Your mother counted the nuts, and took two. That left five. It was your turn. "Who do you think taught Liora?" she said.` },
  { id: 'rul_burned', group: 'ruler', when: burned, scene: 'window', title: 'The lamp from the other side',
    text: `Your mother lives, because Liora died that night. She asked you once where Liora was, and you told her. She has never said a word about it. But every evening she climbs the stairs and lights a lamp in the north window, and nobody else may touch it. "I know what it looks like from the other side," she says.` },
  { id: 'rul_oil', group: 'ruler', when: all(is('kindling'), home), scene: 'window', title: 'Twelve gold a year',
    text: `Liora has a lamp lit in the north window, every winter night. Every year her treasurer tells her that it costs twelve gold, and that nobody is out there any more to see it. She has never let him finish. Once a small child asked her what it was for, then. "It's to say that we're still breathing," said Liora.` },
  { id: 'rul_chair', group: 'ruler', when: is('kindling'), scene: 'hall', title: 'Your mother and the lamp',
    text: `Every evening, when everybody has gone home, your mother comes into the great hall, where the lamp is standing in your chair. She trims the wick with her fingers, and pulls up a stool. She tells the lamp what there was for supper, and who is in love with whom. Then she says good night to it. She calls it by your name.` },
  { id: 'rul_list', group: 'ruler', when: all(quenched, cure, S => est(S, 'commons') >= 35), scene: 'window', title: 'Seventy nights',
    text: S => `The fire had once healed you of the red sleep. When it went out, the sleep came back, and one spring day you didn't wake up.\nBut your people knew what helps: stay with the sleeper, and never stop talking. The list of whose turn it was reached all the way down the stairs. On the seventieth night you opened your eyes, and told ` + (home(S) ? `Liora that she` : `a tanner from Tallow Row that he`) + ` had got the end of the story wrong.` },
  { id: 'rul_one', group: 'ruler', when: all(quenched, cure), scene: 'window', title: 'One name on the list',
    text: S => `The fire had once healed you of the red sleep. When it went out, the sleep came back, and one spring day you didn't wake up. Only company helps. So a list hung on your door of whose turn it was.\n` + (home(S)
      ? `There was one name on it, seventy times: Liora. In the end she had no voice left, and was banging a spoon on a pot. You opened your eyes, and she hit you with her hat.`
      : `There was one name on it, seventy times: Cook. Every night she told you her story about the goose, until she was tired of it and put in a dog. "There is no dog in it," you said.`) },
  { id: 'rul_row', group: 'ruler', when: quenched, scene: 'crypt', title: 'The red sleep comes back',
    text: S => `The fire had once healed you of the red sleep. When it went out, the sleep came back. One day in spring you fell asleep at your desk, and didn't wake up. They put you in a cool room, and left you alone, and kept everybody quiet. Those were the rules. Nobody knew that only company helps.\nYou are lying in the crypt now, next to your father. Every winter, when the first snow falls, ` + (home(S) && !flag(S, 'liora_fire') ? `Liora` : `Cook`) + ` puts a lamp there.` },
  { id: 'rul_warm', group: 'ruler', when: tyrant, scene: 'window', title: 'A hundred and ten years old',
    text: `The fire won't let you die. At ninety you danced at a wedding in Harrowdale. At a hundred and ten you buried the last person who still called you by your name. It's always warm. Some nights you go up to the north window, and stand there for hours, and look out. You can't remember any more what you are looking for.` },
  { id: 'rul_drakespire', group: 'ruler', when: all(is('rising', 'bankrupt', 'conquered'), S => holder(S) !== 'dravane', there('dravane'), S => !!flag(S, 'seraphine_close')), scene: 'drake', title: 'The Queen comes for you',
    text: `One night Queen Seraphine landed her dragon at your window. She had brought you a coat. "I've worked it out," she said. "It costs much less to feed you for the rest of your life than to win your castle back." Now you live in her castle, Drakespire. The dragon acts as if you were a piece of furniture. But every night he sleeps under your window.` },
  { id: 'rul_ash', group: 'ruler', when: is('ash'), scene: 'waste', title: 'The man who saw you again',
    text: `Two winters later, far in the north, a man was driving his cows home in the evening. A long line of the dead went past him in the mist, and he swears that you were walking with them. He took off his hat to you. You didn't look up, he says. You looked like somebody who was in the middle of something.` },
  { id: 'rul_rising', group: 'ruler', when: is('rising'), scene: 'window', title: 'Two rooms in Reedwick',
    text: S => `You live in the village of Reedwick now, in two rooms over a candle shop, and under another name. It's a good life. You have learned to cook an egg. Every winter, when the first snow falls, you put a lamp in your north window. ` + (knowsHer(S) ? `Your mother can't see it, because you are sixty miles too far south. You sit beside it until morning anyway.` : `You don't know yourself who it's for.`) },
  { id: 'rul_daggers', group: 'ruler', when: is('daggers'), scene: 'crypt', title: 'The words on your gravestone',
    text: `They buried you next to your father. Hob the mason asked the lords what he should write on the stone. "Fell down the stairs," they told him. Hob wrote it down, and said nothing. He had written the same thing on your father's stone.` },
  { id: 'rul_pyre', group: 'ruler', when: is('pyre'), scene: 'kitchen', title: 'The girl with the torch',
    text: `The girl who had to hold the torch is a grandmother now. She has never lit a fire in her house again. In winter she takes all eleven grandchildren into one bed with her, to keep warm, and tells them about you. Nobody in that family has ever had the red sleep. The priests can't explain it.` },
  { id: 'rul_bankrupt', group: 'ruler', when: is('bankrupt'), scene: 'council', title: 'Was the crown heavy?',
    text: `The clerk who keeps your crown has got to know you. Once, while he was looking for the key, he asked you if it was heavy. "Not any more," you said. He wrote that down, and had the crown weighed the same evening. He thought that somebody had stolen a piece of it.` },
  { id: 'rul_famine', group: 'ruler', when: is('famine'), scene: 'kitchen', title: 'Two bowls',
    text: `On the morning after the first snow, some of your people came back to see how you were. The door was open, and the floor was swept. You weren't there. On the kitchen table stood two bowls, washed, side by side. Outside, the tracks of two people led away through the snow, toward the north. One of them had worn your boots. The other one had been barefoot.` },
  { id: 'rul_conquered', group: 'ruler', when: is('conquered'), scene: 'window', title: 'The bowl of walnuts',
    text: `They let you keep one thing from your castle. They thought that it would be your sword. You asked for the bowl of walnuts from the kitchen, and taught a guard called Dob the only game that you know. You take one, two or three, and whoever takes the last one has to pay. He always left you four, and you won every evening for a year. Last night he left you five.` },
].concat(MORE_SLIDES);

// ---------------------------------------------------------------------------------------- the name
// The first match is used: { id, when(S, c), text }
export const EPITHETS = [
  { id: 'spared', when: burned, text: 'the Spared' },
  { id: 'barefoot', when: is('kindling'), text: 'the Barefoot' },
  { id: 'lamplighter', when: all(candles, lampLit), text: 'the Lamplighter' },
  { id: 'neighbour', when: candles, text: 'the Neighbour' },
  { id: 'last', when: quenched, text: 'the Last' },
  { id: 'warm', when: tyrant, text: 'the Warm' },
  { id: 'forsworn', when: S => oaths(S, 'broken') >= 3, text: 'the Oathbreaker' },
  { id: 'terrible', when: S => (S.dread || 0) >= 75, text: 'the Terrible' },
  { id: 'heretic', when: is('pyre'), text: 'the Heretic' },
  { id: 'true', when: S => !oaths(S, 'broken') && oaths(S, 'kept') >= 3, text: 'the True' },
  { id: 'beloved', when: S => est(S, 'commons') >= 80, text: 'the Beloved' },
  { id: 'brief', when: S => S.t < 8, text: 'the Brief' },
  { id: 'conqueror', when: S => Object.keys(S.prov || {}).filter(p => owns(S, p)).length >= 12, text: 'the Conqueror' },
  { id: 'late', when: is('daggers'), text: 'the Late' },
  { id: 'mortgaged', when: is('bankrupt'), text: 'the Mortgaged' },
  { id: 'thin', when: is('famine'), text: 'the Thin' },
  { id: 'guest', when: is('conquered'), text: 'the Guest' },
  { id: 'walked', when: is('rising'), text: 'the Thrown Out' },
  { id: 'lost', when: is('ash'), text: 'the Lost' },
  { id: 'remembered', when: () => true, text: 'the Remembered' },
];
