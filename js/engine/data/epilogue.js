// How a reign ends: the closing card, the pages after it, and the name history gives the ruler.
// Shapes: docs/contract.md section 6. The rules that choose the pages are in js/engine/endings.js. Spoilers throughout.
import { home, flag, bond, chose, revealed, status, who, owns, rel, lampLit, emberSpent, lastOne, refuser, shutIn } from './storylib.js';
import { MORE_SLIDES } from './epilogue_more.js';        // told after these: of two pages about the same person the first that fits is the one

// ---------------------------------------------------------------------------------------- the closing card
// text: a string with tokens, or S => string. At most 90 words, shown as it is written (line breaks are paragraphs).
const place = S => (flag(S, 'lamp_gate') && !flag(S, 'lamp') ? `at the gate` : `under the north window`);
const holder = S => (S.prov && S.prov.cinderfell && S.prov.cinderfell.owner) || null;
const CONQUERED = {
  varkald: S => (flag(S, 'ulric_dead')
    ? `Runa Varkald is sitting in your chair. She hasn't changed anything. She has had one thing brought in, which is a lunch basket, and it stands on the table where everybody can see it.\nYou have a room on the east side. She comes to the door of it sometimes in the evening. She would like you to sing something.`
    : `Baron Ulric is sitting in your chair. It is too small for him, and he says so, several times a day. He has put a toll on the Hearth stair. It is fourpence, and he pays it himself, aloud, every time that he goes down.\nYou have a room on the east side, and are asked to dinner on Sundays. He sings. He has never once mentioned who won.`),
  merrow: () => `They haven't moved anything. There is a small label on each of the chairs. On Tuesdays and Thursdays a clerk shows people round, and tells them which of the pieces are original. You may come if you like. You pay at the door, the same as everybody.\nHe always stops at the desk. The last of them used to sit there, he says, doing sums.`,
  dravane: () => `Queen Seraphine got up out of your chair when they brought you in, and then remembered, and sat down again. She had the figures with her. It had cost four hundred and six of hers and nine hundred and thirty of yours. She read you both of them.\n"I had it down as less," said the Queen. She asked if there was anybody whom you would like her to write to.`,
  sarn: () => `The Luminary has been very gentle. He came in barefoot. He went straight down the stair, and knelt, and fed it, and it has never burned so well.\nYou are to stay on, as his guest. He eats what you eat. He has asked you for one thing only, when you have a moment. It is the names of anybody in the town who lives alone.`,
};
export const ENDINGS = {
  candles: {
    id: 'candles', title: 'The Thousand Candles', win: true, scene: 'dawn',
    text: S => `A little cold, in every house, every winter, for ever. That was all that it had ever needed, and nobody had liked to ask.` + (flag(S, 'candles_taken') ? ` You hadn't asked quite all of them, either.` : ``) + `\nIn your hall a thousand people sat down at strangers' tables and were given soup.\nA woman in a nightgown came and took hold of your hand. She turned it over, and felt whether it was warm. It seemed to be what she had come for. ` +
      (flag(S, 'lamp') ? `Then she asked who had been leaving the lamp on.` : flag(S, 'lamp_gate') ? `Then she asked who had moved the lamp.` : `Then she asked who had put out the lamp. You told her.`),
  },
  kindling: {
    id: 'kindling', title: 'The Kindling', win: true, scene: 'dawn',
    text: S => {
      const all = `They stopped where they stood. Then, one after another, they began to feel the cold. By morning the hall was full of people crying, and asking for blankets, and there were not enough.\n`;
      if (flag(S, 'liora_burned')) return all + `They found her ${place(S)} in her stockings. There was a woman beside her, holding her hand in both of her own, and blowing on it.\nYou rule well. Everyone says so. There is a bowl on the kitchen table, and Cook dusts round it. There are five in it. It is your move.`;
      const you = `They found you ${place(S)}, barefoot, with snow on your eyelashes. There was a woman beside you in a nightgown. She had your hand in both of hers, and she was blowing on it.\n`;
      if (home(S)) return all + you + `Liora was crowned in the spring, in the stupid hat. There are three places laid at the high table.`;
      return all + you + `They argued for a year about who should have the chair. In the end they put a lamp on it.`;
    },
  },
  quenched: {
    id: 'quenched', title: 'The Quenched Crown', win: true, scene: 'ashes',
    text: S => `It took everyone left, a chain of buckets, and the whole night. When it went, there was a sound like somebody putting down something heavy.\nIn the yard they sat down in the snow, like people who have finished work. One had her back to the wall ${place(S)}. ` +
      (home(S) ? `Somebody had put a cloak round her. It was Liora's. She had given it away again.` : `Somebody had put a cloak round her. It was yours.`) +
      `\nThen it was only winter. It was a hard one. After it there was a spring, and nobody paid for it.`,
  },
  tyrant: {
    id: 'tyrant', title: 'The Ember Crown', win: true, scene: 'burning',
    text: S => `It was over by midnight. They saw the light in Crownmarch, and took it for the dawn. All of them, you had said, and it was all of them.\nThe March has never been so warm. There are lemons at Harrowdale. Nobody north of the river ever writes. You will be very old, they say, and you believe them.\n` +
      (flag(S, 'lamp') || flag(S, 'lamp_gate') ? `In the spring somebody asks about the lamp, and whether to go on with it. You tell them to take it down. There is nobody left to look at it.` : `You sleep very well.`),
  },
  // the reigns that stop before the end. Before the ruler knows about the fire, these keep quiet about it too
  ash: {
    id: 'ash', title: 'The Last Beacon', win: false, scene: 'snow',
    text: `They came in by the north gate, a little before dawn, and they didn't break anything. They went through the yard, and the kitchen, and down the Hearth stair, like people who have come back for something of their own. By midday it was snowing in the hall.\nThe beacon on the gate went on burning. There was nobody left to put it out.\nOn the south road one of the carters looked back, and saw a person standing in the snow under the north window, looking up. He thought that it was you.`,
  },
  rising: {
    id: 'rising', title: 'The People\'s Rising', win: false, scene: 'village',
    text: S => `It was the bread, in the end. A woman in Tallow Row put her basket down in the road, and didn't pick it up again. By noon there were nine thousand of them, and your guard had taken their helmets off, so that their mothers could see who they were.\nThey were decent about it. They found you a coat. They gave you a loaf, and walked you to the south gate.\n` +
      (S.liora && S.liora.role === 'rebel' ? `Liora was at the front, with the almshouse keys on her belt. "It was your move," she said. "You never moved."`
        : `A small boy wanted to know who you were. "That was the {ruler}," said his mother.`),
  },
  daggers: {
    id: 'daggers', title: 'The Lords\' Night', win: false, scene: 'feast',
    text: `It was between the soup and the meat. There were seven of them, and they had agreed on one each, so that no one of them should have done it. You had time to notice that the salt had been moved. They finished the meal. It seemed a waste not to.\nYoung Lord Peverell was sick in the passage. He told people about it for years: how you had looked all round the table, at every one of them, and then at the door, as if you were expecting somebody.`,
  },
  pyre: {
    id: 'pyre', title: 'The Pyre', win: false, scene: 'burning',
    text: `They were sorry about it. They read it out to you in the shrine, all six pages, and stopped twice to ask if you were following. They had to use the good wood, because of the rain.\nThe torch was given to a girl of fourteen. She had asked to be let off, and they had told her that it was an honour.\nIt was a cold morning. People who had only come to look found that they were holding out their hands.`,
  },
  bankrupt: {
    id: 'bankrupt', title: 'The Bank\'s Crown', win: false, scene: 'council',
    text: `They were very pleasant about it. The bank had sent two clerks, and a cart, and a cushion for the crown. It was all on one page: the Hearth, the keep, the mill, the tolls, the rope on the well. You were to stay on, naturally. People like to see a {ruler} on a balcony.\nYou still have the crown. It has a number on it, on a small white card, and you sign for it when you take it out.`,
  },
  famine: {
    id: 'famine', title: 'The Empty Table', win: false, scene: 'kitchen',
    text: `You weren't overthrown. There wasn't anybody who had the strength. They went at night, mostly, so as not to hurt your feelings, and left the beds made and the doors shut. You went on holding court for a while.\nOne morning Cook put half an egg down in front of you, and put her coat on. She had stopped three weeks longer than anybody else. She had washed up.`,
  },
  conquered: {
    id: 'conquered', title: 'The Conquered Hall', win: false, scene: 'hall',
    text: S => (CONQUERED[holder(S)] ? CONQUERED[holder(S)](S)
      : `There is a different flag on the tower. You can see it from the room that they have given you, which is a good room, with a fire, and a man outside called Dob. He tells you the news. People have more or less got used to it, he says.\nThey have kept your market days, and your weights and measures. They went over them for a month, says Dob, and they couldn't find anything wrong with them.`),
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
const you = (S, c) => candles(S, c) || tyrant(S, c) || burned(S, c) || (quenched(S, c) && cure(S)) || ['rising', 'bankrupt', 'famine', 'conquered'].indexOf(c.ending) >= 0;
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

// ---------------------------------------------------------------------------------------- the pages
// { id, group, pri: 1 (must be told) to 3 (if there is room), of (one page about the same person or house), when(S, c), scene, title, text }
// How many pages a group may have, and the order they come in, is GROUPS in endings.js. At most 60 words, 75 for the last one.
export const SLIDES = [
  // ------------------------------------------------ realm: what the land is like now
  { id: 'realm_candles', group: 'realm', when: candles, scene: 'village', title: 'One bad night',
    text: `It is one bad night in every house, each winter. They have made a thing of it. You let the stove go out, and have the neighbours in, and sit up in all your coats. In Lanternford there is a prize for the worst soup. The children look forward to it for months.` },
  { id: 'realm_burned', group: 'realm', when: burned, scene: 'hall', title: 'The place by the fire',
    text: `Nobody has ever said anything about it. They are very kind. When you come into a room somebody always gets up, to give you the place by the fire. You always say no, thank you.` },
  { id: 'realm_liora', group: 'realm', when: all(is('kindling'), home), scene: 'hall', title: 'Queen Liora',
    text: `She has been told that the hat isn't regal. She wears it to open the council. She rules the way she plays, quickly, with her elbows on the table, and it is a year before anybody works out how she does it. She pays her debts on the day. She always leaves the other side five.` },
  { id: 'realm_lamp', group: 'realm', when: is('kindling'), scene: 'hall', title: 'The lamp in the chair',
    text: `There is a committee, to see to the oil. They had meant to find somebody better, and have never got round to it. The lamp hasn't started a war, or put up the taxes, and it is thought to be a good listener.` },
  { id: 'realm_quenched', group: 'realm', when: quenched, scene: 'village', title: 'Six weeks',
    text: `There are six weeks now, after midwinter, when not much gets done. People have learned to sew, and to put up with one another. On the first warm day everybody goes out, and stands in the road with their eyes shut. It hasn't come from anybody. There is nobody to thank.` },
  { id: 'realm_tyrant', group: 'realm', when: tyrant, scene: 'harbour', title: 'A picture of a whale',
    text: `The maps leave it out now. North of the river there is a picture of a whale. Nobody goes there, and nothing comes from there, and the wind from that side is always warm. The lemons are excellent.` },
  { id: 'realm_came', group: 'realm', when: all(lost, not(is('ash')), act3, revealed), scene: 'wall', title: 'What they wanted',
    text: `They came down from the north that winter. The new people had put another six feet on the wall. They stood along the top of it, and shouted down, to ask what was wanted. It hadn't crossed anybody's mind to ask you, and you were the only one who knew.` },
  { id: 'realm_ash', group: 'realm', when: is('ash'), scene: 'snow', title: 'The other bank',
    text: `There is a wall along the Reedwick now, and it is better than yours was. A man goes up on it every evening with a lantern. Last midwinter he wrote in his book that somebody had stopped on the far bank, and stood there until it was light, looking at him. He had thought of waving.` },
  { id: 'realm_rising', group: 'realm', when: is('rising'), scene: 'village', title: 'By the pump',
    text: S => `Your chair is out in the market, by the pump. Anybody may sit in it who has carried something a long way. On a wet day there is a queue. ` +
      (flag(S, 'told_realm') ? `They have let the fire go down to a red bed, and take it in turns to sit with it, two at a time, so that no one has to be down there alone.`
        : `They bless everybody's barley now, and not only yours. It is much fairer. There is some fever about, in the hill farms.`) },
  { id: 'realm_daggers', group: 'realm', when: is('daggers'), scene: 'feast', title: 'One crown',
    text: `There were seven lords, and one crown. By the spring there were two. They write to each other every week, in the warmest terms, and neither of them will come to dinner.` },
  { id: 'realm_pyre', group: 'realm', when: is('pyre'), scene: 'shrine', title: 'Sundays',
    text: `The fire is fed every Sunday now, properly, with singing. Dawnspire has sent six wardens to see to it. There are roses on the south wall at midwinter. The sexton has asked if he might have another man. It is only for the little ones, he says. The others he can manage.` },
  { id: 'realm_bankrupt', group: 'realm', when: is('bankrupt'), scene: 'harbour', title: 'By return',
    text: `You can order a wonder at any branch now. It takes about ten days, and it comes with a receipt. The one thing that they have never got to balance is the parish registers. The bank has put a very good man on to it.` },
  { id: 'realm_famine', group: 'realm', when: is('famine'), scene: 'waste', title: 'A yard wide',
    text: `The next summer was the best for thirty years. The barley came up by itself, where it had leaked out of the sacks, in a line a yard wide, from your gate all the way down to the ferry. It was the only field in the March. There was nobody there to cut it.` },
  { id: 'realm_conquered', group: 'realm', when: is('conquered'), scene: 'village', title: 'A different hat',
    text: `There are people up the dale who haven't heard yet. The tax is the same. The man who comes for it has a different hat.` },

  // ------------------------------------------------ estates: the people, all together
  { id: 'est_few', group: 'estates', pri: 1, when: all(won, S => spared(S) < 0.55), scene: 'village', title: 'Every other house',
    text: S => `In Tallow Row every other house has its shutters up. The people on either side go in on a Sunday, and light the fire, and sit there for an hour, to keep it aired.` + (chose(S, 'what_did_you_get') === 'land' ? ` It was a man from Skelby who showed them how.` : ``) },
  { id: 'est_gate', group: 'estates', pri: 1, when: all(good, has('six_lords', 'gate')), scene: 'wall', title: 'Until you knock',
    text: S => (flag(S, 'walls_fell') ? `The wall came down on both sides of it. ` : ``) + `Nobody remembered to knock until the Thursday. They had held the gate, all six of them, with the whole of the north coming at it. They have been insufferable about it ever since.` },
  { id: 'est_letters', group: 'estates', pri: 1, when: tyrant, scene: 'window', title: 'In the winter',
    text: `People write to you from all over the world. Their daughter is ill, or the barley is late. You see to it. It is no trouble. You don't open the ones that come in the winter.` },
  { id: 'est_stones', group: 'estates', pri: 2, when: all(good, S => spared(S) >= 0.88 && !flag(S, 'walls_fell')), scene: 'village', title: 'Face down',
    text: `Hob the mason had cut six hundred headstones beforehand, to be on the safe side. He needed fewer than half of them. The rest are in the floor of the new market hall, face down. People dance on them.` },
  { id: 'est_feet', group: 'estates', pri: 2, when: did('midsummer', 'dance'), scene: 'farm', title: 'The {title}\'s Feet',
    text: `There is a dance in the March called the {title}'s Feet. You do it all wrong, on purpose, and then again, faster. They do it at weddings, when the old people have gone to bed. Nobody can remember what it was for.` },
  { id: 'est_names', group: 'estates', pri: 2, when: all(good, S => est(S, 'commons') >= 75), scene: 'farm', title: 'They all come',
    text: `There are thirty children in Cinderfell called {name}. It is a great nuisance at the school. When somebody shouts it in Tallow Row, they all come.` },
  { id: 'est_silence', group: 'estates', pri: 1, when: all(won, S => est(S, 'commons') < 30), scene: 'village', title: 'Tallow Row',
    text: `They don't say anything against you in Tallow Row. They have a way of not saying it. The children can all do it by the time they are six.` },
  { id: 'est_regret', group: 'estates', pri: 2, when: all(good, S => est(S, 'lords') < 25 && !flag(S, 'six_lords')), scene: 'hall', title: 'With regret',
    text: `Most of the lords weren't able to be there for it. They have all written to say how sorry they were. There are fourteen letters, and they are in the same hand.` },
  { id: 'est_horse', group: 'estates', pri: 3, when: all(good, S => est(S, 'lords') >= 70), scene: 'hall', title: 'On a horse',
    text: `The lords have put up a statue of you, on a horse. You fell off your first one, and off most of the others. The sculptor had been told. He has made it a very old horse, with its eyes shut.` },
  { id: 'est_keepers', group: 'estates', pri: 2, when: quenched, scene: 'shrine', title: 'Six hundred Keepers',
    text: `There are six hundred Keepers, and nothing left to keep. For a month or two they went on getting up at four. Then they started going round the houses, and sitting with whoever was by themselves. It turned out to be what they had been good at all along.` },
  { id: 'est_lot', group: 'estates', pri: 3, when: candles, scene: 'village', title: 'By lot',
    text: `It goes by lot, who sits with whom. The first winter Lord Peverell drew a tanner's house in Tallow Row, and took his own cushion. He goes back there every year now, whatever he has drawn. They have got him to stop bringing the cushion.` },
  { id: 'est_hats', group: 'estates', pri: 3, when: is('kindling'), scene: 'village', title: 'The subscription',
    text: S => `There was a subscription, to put up a stone ` + (flag(S, 'liora_burned') ? `to Liora` : `to you`) + `. It came to a great deal, and nobody could agree what to put on it. They spent it in the end on hats. Every child in the March gets one at first snow. None of them fits.` },

  // ------------------------------------------------ price: what it cost, and whom
  { id: 'price_list', group: 'price', pri: 1, when: all(won, has('the_list', 'signed')), scene: 'crypt', title: 'Copied exactly',
    text: S => `There is a stone in the yard at Cinderfell with two hundred names on it. The mason had the list to work from. He has copied it exactly, all the way down to the signature.` +
      (flag(S, 'struck_one') ? ` Number thirty-one has a line through it, and another name written over the top. She was six. He has copied that, too.` : ``) },
  { id: 'price_doors', group: 'price', pri: 1, when: all(woke, has('road_closed')), scene: 'waste', title: 'Side by side',
    text: `The doors are still standing across the north road. In the spring two thousand people came back down it. Each of them went along the row until they had found their own, and opened it, and came through, and shut it behind them. They have never spoken to you about it.` },
  { id: 'price_doors2', group: 'price', pri: 1, when: all(has('road_closed'), not(woke)), scene: 'waste', title: 'Side by side',
    text: `The doors are still standing across the north road, side by side, shut. The carters go round. One of them got down, the first winter, and knocked.` },
  { id: 'price_archer', group: 'price', pri: 1, when: all(woke, did('wrong_way', 'hang')), scene: 'hall', title: 'The best shot in the March',
    text: `The archer's wife came in with the rest of them. She was cold, and cross, and she had lost her shoes. She went from table to table, the whole length of the hall, asking if anybody had seen him. He was the best shot in the March, she said. They would know him if they saw him.` },
  { id: 'price_milestone', group: 'price', pri: 1, when: all(good, has('turned_away')), scene: 'snow', title: 'The first milestone',
    text: (S, c) => ({
      osric: `There is a spear stuck in the ground by the first milestone, on the south road. It is the right way up. He must have asked somebody.`,
      brannoch: `Nobody had thought to watch the south road. In the morning there were tracks on it, a great many of them, as far as the first milestone, and none on this side. He was sitting down. It would have been the knee.`,
      ilse: `There is a lantern at the first milestone, every night, lit. Nobody has ever caught her at it. The dog goes out there at about ten o'clock, and he is back for his breakfast.`,
      miller: `Nobody saw what became of the miller. The cat is still there. It sits on the first milestone, with its back to the gate, and won't be fetched in. They take its dinner out to it.`,
    }[lastOne(S)] || `They found the Keeper at the first milestone. There was a child on either side of her. She had hold of their hands, and it looked as if she had been telling them something. ` + (woke(S, c) ? `The children were quite warm. She wasn't.` : `She had put her own gloves on them.`)) },
  { id: 'price_stone', group: 'price', pri: 1, when: all(won, S => !!wrongly(S), not(has('righted')), not(has('righted_quietly'))), scene: 'crypt', title: 'By the north wall',
    text: `There is a stone in the corner by the north wall, without a name on it. Nobody has ever asked. The gardener cuts the grass all round it, and stops, and does the last bit by hand.` },
  { id: 'price_taken', group: 'price', pri: 1, when: has('candles_taken'), scene: 'window', title: 'The weather',
    text: S => `At ` + ({ varkald: 'Irontor', dravane: 'Drakespire', hollin: 'the Thane\'s hall', lanternford: 'Lanternford', stonekin: 'Highdelve', fens: 'the river', merrow: 'Heron\'s Quay', sarn: 'Dawnspire' }[refuser(S)] || 'the far end of the realm') + ` they had said no. There is one night every winter when all of them sleep badly, and in the morning they talk about the draughts. You have started to write to them about it. You've got as far as the date.` },
  { id: 'price_cake', group: 'price', pri: 2, when: all(is('candles', 'quenched'), you, did('jubilee_2', 'send')), scene: 'hall', title: 'The hundred',
    text: `Every midwinter the hundred come up to the keep in their good coats, to say thank you for Dawnspire. They bring a cake. You cut it yourself. You have learned how to look as if you were eating it.` },
  { id: 'price_cap', group: 'price', pri: 2, when: has('small_cap'), scene: 'window', title: 'Blue wool',
    text: (S, c) => (you(S, c) ? `There is a cap at the back of your desk drawer, in blue wool. You did ask what his name was. The man had only ever said "my boy".`
      : `They found a child's cap at the back of your desk drawer, in blue wool, when they came to clear it. Nobody knew whose it was. It was a good cap. The steward's little boy has it now.`) },
  { id: 'price_ford', group: 'price', pri: 2, when: has('hanged_at_ford'), scene: 'field', title: 'No trees',
    text: `There aren't any trees at the ford now. They were cut down in one night, all seven of them, and left where they fell. The carters say that the horses still won't stop there to drink.` },
  { id: 'price_cloth', group: 'price', pri: 1, when: all(won, revealed, S => emberSpent(S) === 0), scene: 'hall', title: 'A cloth',
    text: `The hermit's cloth is in the glass case in the hall, where they used to keep the crown. Visitors always ask about it. It is what he carried the stones in, they are told, one for each time. They look, and there aren't any stones. No, says the porter. That's it.` },
  { id: 'price_floor', group: 'price', pri: 2, when: all(good, revealed, S => emberSpent(S) >= 8), scene: 'hall', title: 'In front of the chair',
    text: S => `The hermit left the stones behind, in their cloth, on the top stair. There were ${emberSpent(S)} of them. Hob has set them in the floor in front of the chair. Whoever has it next will have to walk over them to sit down.` },

  // ------------------------------------------------ vow: what your word was worth
  { id: 'vow_worthless', group: 'vow', pri: 1, when: S => oaths(S, 'broken') >= 3, scene: 'village', title: 'A {ruler}\'s promise',
    text: `"A {ruler}'s promise" is a thing that they say in the March. It is what you call a chair with three legs, or ice with water on it. They don't say it unkindly. It has outlived most of the people that you made them to.` },
  { id: 'vow_true', group: 'vow', pri: 1, when: S => !oaths(S, 'broken') && oaths(S, 'kept') >= 4, scene: 'farm', title: 'We\'ll call it a {name}',
    text: `In Lanternford, when two people shake hands on something, and don't trouble to have it written down, they say, "We'll call it a {name}." The lawyers have asked for it to be stopped.` },
  { id: 'vow_quenched', group: 'vow', pri: 1, when: all(quenched, has('vow', 'keeper'), not(has('second_fire'))), scene: 'ashes', title: 'In your own writing',
    text: `You had sworn that it would not go out under you. It is in the Keepers' book, in your own writing, with the date. Underneath, in a different hand, it says: "It didn't go out. It was put out." They have let that stand.` },
  { id: 'vow_basket', group: 'vow', pri: 1, when: all(good, has('second_fire')), scene: 'hearth', title: 'The one that spits',
    text: S => `You swore that the fire would not go out under you. It is in an iron basket, and it is made of wood, and it smokes. {warden} gets up at four to see to it. It hasn't gone out.` },
  { id: 'vow_foal', group: 'vow', pri: 1, when: all(good, has('ate_horses')), scene: 'farm', title: 'One white foot',
    text: `There are hardly any horses left in the March. People walk, and give one another a hand on the hill at Harrowdale. This spring there was a foal there, in somebody's back field. It has one white foot. They can't account for it.` },
  { id: 'vow_slate', group: 'vow', pri: 2, when: all(won, vowed('vow_shield', 'kept')), scene: 'village', title: 'So far',
    text: `The slate is over the granary door still. "No one will starve," it says. Somebody once wrote "so far" underneath it, and somebody else has rubbed that out.` },
  { id: 'vow_nail', group: 'vow', pri: 2, when: all(won, vowed('vow_shield', 'broken')), scene: 'village', title: 'The nail',
    text: `There is a nail in Tallow Row where the slate used to hang. They won't hang anything else on it. They won't take it out, either.` },
  { id: 'vow_furniture', group: 'vow', pri: 1, when: all(good, did('due_restorer', 'hold')), scene: 'village', title: 'Not quite where it was',
    text: `In the last of the four villages they had carried all their furniture out into the road, that winter, and then carried it in again. It has never gone back quite where it was. They could put it right. They don't.` },
  { id: 'vow_cart', group: 'vow', pri: 1, when: all(good, did('due_restorer', 'ask')), scene: 'farm', title: 'Tied up with string',
    text: `The fourth village has sent back your cart. They had mended the wheel. In the bottom of it were sixteen of your arrows, wiped, and tied up with string. They were sorry about the others.` },
  { id: 'vow_ditch', group: 'vow', pri: 1, when: all(good, did('due_restorer', 'line')), scene: 'farm', title: 'Only a ditch',
    text: `There is an old woman who lives on this side of the line now. Every evening she steps over it, and stands there for a while in what used to be her road, and steps back. It is only a ditch.` },
  { id: 'vow_border', group: 'vow', pri: 3, when: all(won, vowed('vow_restorer', 'kept')), scene: 'farm', title: 'Ploughed over',
    text: `There is hardly anyone under thirty in the March who could tell you where the border used to be. They have ploughed it.` },
  { id: 'vow_thumb', group: 'vow', pri: 3, when: all(won, vowed('vow_restorer', 'broken')), scene: 'council', title: 'Every acre',
    text: `The map in the council room has worn through at one edge. It is where people have always put a thumb over it, when you came in.` },

  // ------------------------------------------------ houses: your neighbours
  { id: 'dra_failed', group: 'houses', of: 'dravane', pri: 1, when: all(won, has('seraphine', 'failed')), scene: 'drake', title: 'The tower at Drakespire',
    text: `They found him on top of the tower at Drakespire, in the snow, curled round something. He won't let anybody get near enough to see what it is.` },
  { id: 'dra_tyrant', group: 'houses', of: 'dravane', pri: 1, when: all(tyrant, there('dravane'), S => close(S) || !!flag(S, 'seraphine_friend')), scene: 'drake', title: 'Both her boots',
    text: `Queen Seraphine came once, in the spring, by the window. She had worked out how many there had been. She put it down on your desk, folded, and did up both her boots. You have it still. You haven't looked.` },
  { id: 'dra_dead', group: 'houses', of: 'dravane', pri: 1, when: all(is('kindling', 'daggers', 'pyre'), not(burned), there('dravane'), close), scene: 'drake', title: 'About thirty days',
    text: S => (chose(S, 'open_window') === 'stay'
      ? `They hadn't liked to move her boots from under your chair. The Queen came for them in the spring, by the window, and sat down to put them on, and was there until it got dark. "I'd had today down as one of them," said Seraphine.`
      : `The Queen came in the spring, by the window, out of habit. It was shut. Cook found her on the tiles in the morning, with the dragon curled round her. "I'd had today down as one of them," said Seraphine.`) },
  { id: 'dra_burned', group: 'houses', of: 'dravane', pri: 1, when: all(burned, there('dravane'), close), scene: 'drake', title: 'About thirty days',
    text: `Seraphine used to tell you the figure, every new year. It takes two people to work it out, she says, and she hasn't liked to ask you.` },
  { id: 'dra_sum', group: 'houses', of: 'dravane', pri: 1, when: all(is('candles', 'quenched'), you, there('dravane'), close, not(has('dragon_used')), not(has('dragon_burned'))), scene: 'drake', title: 'She has shown you the working',
    text: `She tells you the figure every new year, on the roof, with her boots off. It was thirty, the first time. Last year it was two hundred and eight. Seraphine can't see how it can go on going up. She has shown you the working.` },
  { id: 'dra_net', group: 'houses', of: 'dravane', pri: 2, when: all(good, has('seraphine', 'came'), not(has('dragon_used')), not(has('dragon_burned'))), scene: 'drake', title: 'The net',
    text: `The net is still in the orchard, slung between two trees. It makes a very good swing. The dragon pushes.` },
  { id: 'dra_light', group: 'houses', of: 'dravane', pri: 2, when: all(good, has('seraphine', 'helped')), scene: 'drake', title: 'A light on the tower',
    text: `There is still a light on the tower at Drakespire, every night. It isn't a signal, the carters say. It is only to let you know that they are up.` },
  { id: 'dra_towers', group: 'houses', of: 'dravane', pri: 2, when: all(is('candles', 'quenched'), you, has('refused_seraphine'), there('dravane')), scene: 'drake', title: 'The third from the left',
    text: `Queen Seraphine has a very good drawing of your walls, with the towers numbered. She has written to say that the third from the left is leaning. It was.` },

  { id: 'mer_vault', group: 'houses', of: 'merrow', pri: 1, when: all(quenched, has('hearth_pledged')), scene: 'harbour', title: 'As agreed',
    text: `The bank came for the Hearth in the spring, with a cart. You had signed for it. It was a heap of wet ash. They took it all the same. It is in a vault under Heron's Quay, in a box with a number on.` },
  { id: 'mer_flowers', group: 'houses', of: 'merrow', pri: 1, when: all(won, there('merrow'), S => T(S) === 'chancellor' && !!flag(S, 'judged')), scene: 'crypt', title: 'White roses',
    text: `It has never been proved against Lady Ysolde. There are white roses for your father's tomb every year, from Heron's Quay, on the anniversary. They always come the day before.` },
  { id: 'mer_framed', group: 'houses', of: 'merrow', pri: 2, when: all(candles, there('merrow')), scene: 'harbour', title: 'At no interest',
    text: `Lady Ysolde was asked for a little cold, every winter, for ever, at no interest. She had it put in writing, and read it through twice, looking for the catch. There wasn't one. It is the only paper in Heron's Quay that she has ever had framed.` },
  { id: 'mer_portrait', group: 'houses', of: 'merrow', pri: 2, when: all(good, there('merrow'), vowed('debt_merrow', 'kept')), scene: 'harbour', title: 'In the front hall',
    text: `There is a portrait of you in the front hall of the bank at Heron's Quay, where the other debtors have to walk past it. It is the only one they have of anybody who paid.` },
  { id: 'mer_owed', group: 'houses', of: 'merrow', pri: 3, when: all(good, you, there('merrow'), S => !!S.debt && S.debt.owed > 60), scene: 'harbour', title: 'No hurry',
    text: `You still owe the bank a good deal of money. Lady Ysolde has written to say that there is no hurry. That was the whole of the letter. {chancellor} has had it looked at by three different lawyers.` },

  { id: 'sar_asked', group: 'houses', of: 'sarn', pri: 1, when: all(candles, there('sarn'), did('luminary_answer')), scene: 'hearth', title: 'The one thing that was different',
    text: `The Luminary walked to Cinderfell to go over your figures. They were his. He found the one thing that was different, and put his finger on it. "You asked them," said Malachar. He sat down on the stair. It had not once crossed his mind.` },
  { id: 'sar_tyrant', group: 'houses', of: 'sarn', pri: 1, when: all(tyrant, there('sarn')), scene: 'waste', title: 'Forty years of sums',
    text: `The Luminary walked up in the spring, to see it. He had spent forty years on the sums. It had never occurred to him to use the ones who had already paid. He looked at it for a long time. "That's very good," said Malachar. He went home, and had his own stove taken out.` },
  { id: 'sar_round', group: 'houses', of: 'sarn', pri: 1, when: all(good, there('sarn'), did('malachars_light', 'how', 'no')), scene: 'farm', title: 'Going round',
    text: `Malachar has still got the list. He is going round it on foot. He knocks, and is given a cup of something, and asks them how they are. Then he goes out into the road and crosses them off.` },

  { id: 'var_dead', group: 'houses', of: 'varkald', pri: 1, when: has('ulric_dead'), scene: 'field', title: 'Irontor',
    text: `They used to put wool in their ears at Irontor, when he started. There isn't any singing there now. It is the quiet, a sergeant says, that he can't get used to.` },
  { id: 'var_jailed', group: 'houses', of: 'varkald', pri: 1, when: all(won, has('ulric_jailed'), not(has('ulric_dead'))), scene: 'council', title: 'The verse',
    text: `Baron Ulric is in the cells still, and sings. They offered him the door at the thaw. He asked if he might finish the verse.` },
  { id: 'var_glove', group: 'houses', of: 'varkald', pri: 2, when: all(good, there('varkald'), did('ulric_no_toll'), S => status(S, 'varkald') !== 'war'), scene: 'field', title: 'With his hand out',
    text: `Nobody has paid to cross the Baron's bridge since. He stands there every morning, all the same, with his hand out. People shake it. He has had to get a glove.` },
  { id: 'var_inn', group: 'houses', of: 'varkald', pri: 2, when: all(good, not(there('varkald')), not(has('ulric_dead')), not(has('ulric_jailed'))), scene: 'farm', title: 'Fourpence for the stairs',
    text: `Baron Ulric keeps an inn now, on the Reedwick road. He charges for the stairs. People go a long way round to stay there.` },
  { id: 'var_horse', group: 'houses', of: 'varkald', pri: 2, when: all(good, there('varkald'), not(has('ulric_dead')), S => rel(S, 'varkald') < 20), scene: 'field', title: 'The horse',
    text: `Baron Ulric says that he won it by himself. He has had a song made about it, with a great many verses. You are in it. You are the horse.` },

  { id: 'hol_lanterns', group: 'houses', of: 'hollin', pri: 1, when: all(good, has('children', 'hollin')), scene: 'snow', title: 'Twelve miles',
    text: `The Thane keeps meaning to take the lanterns down, now that the children have gone home. He goes round every evening, twelve miles, and fills them.` },
  { id: 'hol_corrections', group: 'houses', of: 'hollin', pri: 2, when: all(woke, there('hollin'), did('warm_house')), scene: 'shrine', title: 'Ten years of it',
    text: `All thirty of them got up, in that long hall in the wood, on the same morning. They had been talked to for ten years, by a great many people, and they had heard every word. One of them has some corrections.` },
  { id: 'hol_speech', group: 'houses', of: 'hollin', pri: 2, when: all(quenched, there('hollin'), did('warm_house')), scene: 'hall', title: 'The Thane\'s speech',
    text: `They asked the Thane to speak about it at Lanternford, to four hundred people. He stood up. "You just sit with them," he said, and sat down. It is thought to be the best speech that anybody has ever made there.` },

  { id: 'lan_vote', group: 'houses', of: 'lanternford', pri: 2, when: all(candles, there('lanternford')), scene: 'hall', title: 'One against',
    text: `Odile Tarn puts it to the vote every autumn, whether to go on with it. It is always carried. There is one man who votes against. He is always the first to let his stove go out.` },
  { id: 'lan_thanks', group: 'houses', of: 'lanternford', pri: 3, when: all(is('kindling', 'quenched'), there('lanternford')), scene: 'hall', title: 'A vote of thanks',
    text: `Lanternford has passed a vote of thanks. It took two days. There were eleven against, and a rider about the drains.` },
  { id: 'sto_opinion', group: 'houses', of: 'stonekin', pri: 3, when: all(won, there('stonekin')), scene: 'ruin', title: 'In the diary',
    text: `Elder Dagny has been asked what the Stonekin think of you. She would sooner not be hurried. She will be able to say in about two hundred years. She has put it in the diary.` },
  { id: 'fen_count', group: 'houses', of: 'fens', pri: 1, when: all(good, has('children', 'maud')), scene: 'harbour', title: 'Four thousand and thirteen',
    text: `Cutter Maud brought them all back, and stood on the quay while they were counted. You had given her four thousand and twelve. There were four thousand and thirteen. She won't discuss it.` },

  // ------------------------------------------------ council: the people at your table
  { id: 'cou_sentence', group: 'council', of: 'osric', pri: 1, when: all(good, guilty('chancellor', 'cell'), has('asked_traitor', 'say')), scene: 'council', title: 'The end of the sentence',
    text: (S, c) => (you(S, c) ? `You went down in the spring, and told Osric` : `Somebody went down in the spring, and told Osric`) + ` how the sentence would have ended. He listened to it with his head on one side. "Yes," he said. "That's how he would have put it."` },
  { id: 'cou_sundries', group: 'council', of: 'osric', pri: 1, when: all(won, guilty('chancellor', 'cell')), scene: 'council', title: 'One entry',
    text: `Osric does the almshouse books now, from his cell. They are correct to the penny. He opened Sundries again, in the spring, for a single entry. It is his own candle.` },
  { id: 'cou_left', group: 'council', of: 'brannoch', pri: 1, when: all(won, guilty('marshal', 'cell')), scene: 'council', title: 'It sticks',
    text: `They had let Sir Brannoch out, on the last night, to see to people's straps. In the morning he went back down by himself, and asked for the door to be locked. It sticks, he said. You have to lift it on the left.` },
  { id: 'cou_dog', group: 'council', of: 'ilse', pri: 1, when: all(won, guilty('whisperer', 'cell')), scene: 'council', title: 'For his breakfast',
    text: `On the last night Ilse's cell was empty. In the morning she was back in it, with the door shut. The dog goes down there every evening now, by himself, and comes up again for his breakfast.` },
  { id: 'cou_corner', group: 'council', of: 'traitor', pri: 1, when: all(is('daggers', 'pyre'), has('judged', 'cell')), scene: 'crypt', title: 'One corner',
    text: S => { const w = T(S) === 'whisperer'; return `It was two days before anybody thought of the cells. ${NAME[T(S)]} had made the bed, and had a coat on. ${w ? `She` : `He`} asked if there was going to be a funeral, and whether ${w ? `she` : `he`} might be let out for it. They let ${w ? `her` : `him`} carry one corner.`; } },
  { id: 'cou_spectacles', group: 'council', of: 'osric', pri: 1, when: all(won, guilty('chancellor', 'block')), scene: 'council', title: 'His spectacles',
    text: (S, c) => (you(S, c) ? `You still have his spectacles. You had been holding them for him. You tried them on, once. Everything near you was as sharp as a pin, and you couldn't see as far as the door.`
      : `When they turned out your desk there was a pair of spectacles in it that weren't yours. The clerk held them for a bit. Then he put them back where they had been, square to the edge.`) },
  { id: 'cou_voice', group: 'council', of: 'brannoch', pri: 1, when: all(won, guilty('marshal', 'block')), scene: 'field', title: 'The voice',
    text: `The man who held on to his sleeve has the training of the recruits now. He does it in Sir Brannoch's voice. He doesn't know that he is doing it, and none of them is old enough to tell him.` },
  { id: 'cou_tune', group: 'council', of: 'ilse', pri: 1, when: all(won, guilty('whisperer', 'block')), scene: 'window', title: 'In the middle of a line',
    text: `The stable boys have all started whistling the same tune. They can't say where they got it. They stop, every one of them, at the same place, and don't know how it goes on.` },
  { id: 'cou_label', group: 'council', of: 'osric', pri: 1, when: all(good, guilty('chancellor', 'patron'), did('one_more', 'in', 'go')), scene: 'wall', title: 'The right way up',
    text: `Osric went home to Heron's Quay as soon as the road was open. He hadn't been asked to go, and he hadn't been asked to stay. He left his spear in the rack, the right way up, with a label on it.` },
  { id: 'cou_mended', group: 'council', of: 'brannoch', pri: 1, when: all(good, guilty('marshal', 'patron'), did('one_more', 'in', 'go')), scene: 'wall', title: 'The weak corner',
    text: `There was always a weak corner on the north side of the wall. There isn't now. Sir Brannoch did it himself, in the spring, on his bad knee, with Hob holding the string for him. Then he went home to his girl. He hadn't mentioned it to anybody.` },
  { id: 'cou_buttery', group: 'council', of: 'ilse', pri: 1, when: all(good, guilty('whisperer', 'patron'), did('one_more', 'in', 'go')), scene: 'kitchen', title: 'Behind the buttery',
    text: `By the morning Ilse had gone. There is a stair behind the buttery that is never watched. It had been swept, from top to bottom, and there was a light left on it.` },
  { id: 'cou_biscuits', group: 'council', of: 'osric', pri: 1, when: all(won, guilty('chancellor', 'patron'), not(did('one_more'))), scene: 'kitchen', title: 'No card',
    text: (S, c) => `Every year, on your birthday, there is a tin of biscuits from Heron's Quay. It doesn't come with a card. ` + (you(S, c) ? `You have never eaten one. You have never thrown one away, either.` : `They must have told him by now. He goes on sending it.`) },
  { id: 'cou_porter', group: 'council', of: 'brannoch', pri: 1, when: all(good, guilty('marshal', 'patron'), not(did('one_more'))), scene: 'field', title: 'How she is doing',
    text: `Wenna Hale came for the last night, with sixty riders, and has stayed. She has the training of the host. On feast days an old man with a bad knee gets as far as the south gate, and asks the porter how she is doing, and goes home.` },
  { id: 'cou_spoke', group: 'council', of: 'ilse', pri: 1, when: all(won, guilty('whisperer', 'patron'), not(did('one_more'))), scene: 'shrine', title: 'One question',
    text: `Ilse is still in the chapel at Dawnspire. The novices say that she has spoken once, on the day that the news came. She asked if anybody had thought to feed the dog.` },
  { id: 'cou_which', group: 'council', of: 'traitor', pri: 1, when: all(lost, did('he_did_not_fall'), S => !flag(S, 'judged')), scene: 'council', title: 'One of the three',
    text: `One of your council has done very well out of it. There is a house in the south, with a garden, and a small pension from somebody abroad. It has never come out which of the three it was.` },

  { id: 'cou_letters', group: 'council', of: 'brannoch', pri: 1, when: all(won, sits('marshal', 'brannoch'), has('wenna', 'home')), scene: 'kitchen', title: 'Four hundred letters',
    text: `There were four hundred letters in Wenna's bag. Sir Brannoch is reading them to her, one every night, in order, after supper. He does all of the voices. They have got as far as the year that she was eleven.` },
  { id: 'cou_window', group: 'council', of: 'brannoch', pri: 2, when: all(good, sits('marshal', 'brannoch'), has('wenna', 'seen')), scene: 'field', title: 'Three days',
    text: `Sir Brannoch takes three days every spring. He stands at the gate at Drakespire with his hat in his hand, and a window opens a long way up. Last year she came down.` },
  { id: 'cou_clock', group: 'council', of: 'brannoch', pri: 3, when: all(good, sits('marshal', 'brannoch')), scene: 'field', title: 'A clock',
    text: `Sir Brannoch has retired. They gave him a clock. He was back in the yard by seven the next morning, because somebody was going to do it wrong. He says that it is only until there is another man for it. They have stopped looking for one.` },
  { id: 'cou_blanket', group: 'council', of: 'osric', pri: 2, when: all(candles, sits('chancellor', 'osric')), scene: 'council', title: 'Half a blanket',
    text: `Osric worked out what it came to, each. It was about half a blanket. Then he left out all the children, and did it again, and it was about half a blanket. He has written that down twice, and underlined it.` },
  { id: 'cou_balance', group: 'council', of: 'osric', pri: 2, when: all(quenched, sits('chancellor', 'osric')), scene: 'council', title: 'The other side',
    text: `Osric had always had the fire in the books on the left-hand side, with the things that you own. He has moved it over to the right, and ruled it off. He says that it is the first time they have ever balanced.` },
  { id: 'cou_papers', group: 'council', of: 'osric', pri: 2, when: all(is('kindling'), not(burned), sits('chancellor', 'osric')), scene: 'council', title: 'Square to the edge',
    text: `Osric still goes in every evening, and squares the papers on your desk to the edge. There haven't been any new ones.` },
  { id: 'cou_closed', group: 'council', of: 'osric', pri: 1, when: all(tyrant, sits('chancellor', 'osric')), scene: 'council', title: 'Two lines',
    text: `Osric has retired. The last thing he entered was the number of them. He had it exactly. He ruled two lines underneath, as one does when an account is closed, and left his keys on top of the book, square to the edge.` },
  { id: 'cou_nothing', group: 'council', of: 'ilse', pri: 2, when: all(good, you, not(burned), sits('whisperer', 'ilse')), scene: 'window', title: 'Nothing to report',
    text: `Ilse came to apologize. She had nothing to tell you, for the whole of the month. People were asleep, she said, or cooking, or having the argument that they had last year. She had written it all out, in case. It is the best thing that you have ever read.` },
  { id: 'cou_yours', group: 'council', of: 'ilse', pri: 1, when: all(is('kindling'), not(burned), sits('whisperer', 'ilse')), scene: 'window', title: 'In your voice',
    text: `Ilse remembers everything. People go and sit with her, to hear you: how you said good morning, and what you used to say to the dog. She does it in your voice. She has never had to make anything up.` },
  { id: 'cou_letoff', group: 'council', of: 'ilse', pri: 1, when: all(tyrant, sits('whisperer', 'ilse')), scene: 'window', title: 'Let off',
    text: `Ilse came to ask if she might be let off remembering it. You said that you didn't know how one did that. "No," said Ilse. "I thought that you might have found a way."` },
  { id: 'cou_shoes', group: 'council', of: 'thessaly', pri: 1, when: all(won, has('thessaly_burned')), scene: 'hearth', title: 'The top step',
    text: `Mother Thessaly's shoes are still on the top step, side by side. It is quite a narrow stair. People walk round them.` },
  { id: 'cou_morning', group: 'council', of: 'thessaly', pri: 1, when: all(tyrant, sits('warden', 'thessaly')), scene: 'hearth', title: 'Good morning',
    text: `Mother Thessaly put her keys down beside your plate, at breakfast, and went out. She had said good morning in that room every day for forty years. She didn't say it.` },
  { id: 'cou_onions', group: 'council', of: 'thessaly', pri: 1, when: all(good, has('thessaly_healer')), scene: 'shrine', title: 'What it cost',
    text: `At Mother Thessaly's it takes three weeks to get over anything, and they complain the whole way. When one of them goes home on their own two feet, she writes it on the wall by the door, with the date, and what it cost. It is mostly onions.` },
  { id: 'cou_stick', group: 'council', of: 'thessaly', pri: 1, when: all(good, has('thessaly_keeps')), scene: 'hearth', title: 'The principle',
    text: (S, c) => (quenched(S, c) ? `There is nothing at the bottom of the Hearth stair now but a drain. Mother Thessaly still sits at the top of it, with the stick across her knees. It is the principle.`
      : `Mother Thessaly is still at the top of the Hearth stair, with the stick across her knees. She has turned back two Luminaries, a duke, and a man who had come about the drains.`) },
  { id: 'cou_ninety', group: 'council', of: 'thessaly', pri: 2, when: all(good, sits('warden', 'thessaly')), scene: 'hearth', title: 'Ninety',
    text: `Mother Thessaly had always thought that she looked ninety because of the fire. In the summer she went to see her sister at Harrowdale, who has never been near one. She looks ninety as well. Thessaly was put out about it for a week.` },
  { id: 'cou_gloves', group: 'council', of: 'ansel', pri: 1, when: all(won, has('ansel_king')), scene: 'crypt', title: 'He won\'t mind',
    text: `People leave gloves on Ansel's tomb. By the second winter there were so many that Cook's pie thieves had started giving them out again, at the gate. They always say whose they are. "They're Brother Ansel's," they say. "He won't mind."` },
  { id: 'cou_gap', group: 'council', of: 'ansel', pri: 1, when: all(won, has('ansel_hidden')), scene: 'crypt', title: 'The gap in the book',
    text: `The clerk had left a gap in the book, for his other name. After two years a woman came up from Reedwick, to ask about her son, who was something in libraries, and never wrote. It is filled in now. The clerk showed her how carefully it had been ruled.` },
  { id: 'cou_verse', group: 'council', of: 'ansel', pri: 1, when: all(good, has('page_back')), scene: 'snow', title: 'A verse about drains',
    text: `They sing Ansel's page on the longest night, in all the villages, to the pie thief's tune. It is rather a jolly one. There is a verse about drains, which isn't in the original.` },
  { id: 'cou_hook', group: 'council', of: 'ansel', pri: 1, when: all(good, has('ansel_went')), scene: 'snow', title: 'The porter\'s hook',
    text: `There is a coat on a hook in the porter's lodge at the north gate. It doesn't belong to anybody. Whoever has the gate on the longest night puts it on.` },
  { id: 'cou_drain', group: 'council', of: 'ansel', pri: 1, when: all(quenched, sits('warden', 'ansel')), scene: 'ashes', title: 'What was underneath',
    text: `When the ash had been cleared, Brother Ansel had himself let down into the pit on a rope. There is a drain at the bottom of it, from the time of the first kings. He was gone for six hours. They have never seen anybody so happy.` },
  { id: 'cou_volume', group: 'council', of: 'ansel', pri: 2, when: all(woke, sits('warden', 'ansel')), scene: 'hearth', title: 'Volume seven',
    text: `Brother Ansel is writing a history of drains. He reads it aloud to the fire, a chapter every night. He has got to volume seven. It has gone down to a very small, low, attentive sort of fire.` },
  { id: 'cou_goat', group: 'council', of: 'mara', pri: 2, when: all(good, sits('chancellor', 'mara')), scene: 'council', title: 'The goat',
    text: `The goat has died, at twenty-six. Mara Quill has found that there was a fund for the funeral, too. It had been put by in your grandfather's day, at four per cent, and forgotten. It has paid for a school.` },
  { id: 'cou_nolaugh', group: 'council', of: 'mara', pri: 1, when: all(tyrant, sits('chancellor', 'mara')), scene: 'council', title: 'No mistakes',
    text: `Mara Quill used to laugh whenever she found a mistake. She hasn't laughed since the spring. There haven't been any.` },
  { id: 'cou_contract', group: 'council', of: 'corwin', pri: 1, when: all(good, sits('marshal', 'corwin')), scene: 'field', title: 'No date on it',
    text: (S, c) => `Red Corwin's contract ran out at noon, on the last day. In the spring he drew up another one, and brought it in. It has no date at the end of it. ` + (you(S, c) ? `He wanted you to know that it wasn't sentiment. He had run out of paper.` : `There wasn't anyone to sign for the other side, so he has signed it twice.`) },
  { id: 'cou_notice', group: 'council', of: 'corwin', pri: 1, when: all(tyrant, sits('marshal', 'corwin')), scene: 'field', title: 'A month\'s notice',
    text: `Red Corwin has given you a month's notice, in writing. He has fought for eleven rulers, and been paid by nine. He had never before sent the money back.` },
  { id: 'cou_soup', group: 'council', of: 'tansy', pri: 2, when: all(good, sits('whisperer', 'tansy')), scene: 'kitchen', title: 'Where they stop',
    text: `Tansy still brings in the soup. All the ambassadors have been told about her by now, and they stop talking when she comes in. It is wonderful, she says, how much you can tell from where somebody stops.` },
  { id: 'cou_tastes', group: 'council', of: 'tansy', pri: 1, when: all(tyrant, sits('whisperer', 'tansy')), scene: 'kitchen', title: 'The first spoonful',
    text: `Tansy still brings your soup. She takes the first spoonful herself now, standing there, in front of you. You had never asked her to. She thought that you would want to know that she had thought about it.` },

  // ------------------------------------------------ people: the ones whose names you nearly didn't ask
  { id: 'ppl_middle', group: 'people', pri: 1, when: woke, scene: 'field', title: 'In the middle of something',
    text: (S, c) => `The man with the hod of bricks has finished his wall. It took him an afternoon. ` + (c.ending === 'kindling' && !(home(S) && bond(S) >= 3) && !burned(S, c) ? `He did it in your hat. ` : ``) +
      `The wedding went ahead on the Saturday, twenty years late. The bride's mother had been going to say something. She said it.` },
  { id: 'ppl_mother', group: 'people', pri: 1, when: all(woke, there('dravane'), S => !!flag(S, 'seraphine_told') || chose(S, 'dark_rings') === 'her', not(has('seraphine', 'failed'))), scene: 'drake', title: 'The same age',
    text: `There was a woman among them in a flying coat, twenty years out of date. The dragon found her first. He put his chin down flat in the snow, and made a noise that he had never been heard to make. She and Seraphine are the same age now, near enough. They were on the roof until it got light, under one blanket, both talking.` },
  { id: 'ppl_buckets', group: 'people', pri: 1, when: quenched, scene: 'ashes', title: 'The buckets',
    text: S => `The buckets are stacked in rows, all along the edge of the pit. Nobody had told them to. There are names on the wall behind, in a great many different hands, and some of them only crosses. ` + (flag(S, 'solmere_read') ? `You have seen one like it. ` : ``) + `Underneath it says, "You're welcome."` },
  { id: 'ppl_wick', group: 'people', pri: 1, when: all(woke, has('wick', 'lost')), scene: 'kitchen', title: 'The end of the goose',
    text: S => `Wick came in by the kitchen door, in his nightshirt, and wanted to know who had been doing the pots, because they were a disgrace. ` + (flag(S, 'buckle_gone') ? `Buckle was behind him, with the good coat over his arm. ` : ``) + `Cook told him how the story about the goose came out. He said that he'd guessed it.` },
  { id: 'ppl_wick2', group: 'people', pri: 1, when: all(quenched, has('wick', 'lost')), scene: 'kitchen', title: 'The end of the goose',
    text: `They found Wick on the kitchen step, in his nightshirt, with his head against the door. He had very nearly got in. Cook wouldn't have any help with him. She told him the whole of the story about the goose, from the beginning, with the door shut.` },
  { id: 'ppl_pask', group: 'people', pri: 1, when: all(woke, has('pask_cold')), scene: 'window', title: 'He never missed',
    text: `Old Pask was at the top of his ladder, at the north window, with the can in his hand. He had been walking since the autumn. He was perfectly all right, he said, only he would like it put down in the book that he hadn't missed a night.` },
  { id: 'ppl_shoe', group: 'people', pri: 1, when: all(woke, has('one_shoe')), scene: 'hall', title: 'The other shoe',
    text: `She was by the hall door, with one foot tucked up behind her like a heron. He had the other shoe inside his coat. He had kept it there for so long that it was warm. "You took your time," she said.` },
  { id: 'ppl_shoe2', group: 'people', pri: 1, when: all(quenched, has('one_shoe')), scene: 'hall', title: 'The other shoe',
    text: `The archer found her sitting by the hall door, with all the rest of them. He put the other shoe on her, and did it up, and sat there with her until it was light.` },
  { id: 'ppl_shoe3', group: 'people', pri: 1, when: all(tyrant, has('one_shoe')), scene: 'hall', title: 'The other shoe',
    text: `In the morning the archer went and looked for a long time by the hall door. He found the shoe. He has the pair of them on a shelf.` },
  { id: 'ppl_laces', group: 'people', pri: 1, when: all(woke, did('wrong_way', 'post')), scene: 'wall', title: 'By their laces',
    text: `In the morning the shoes had gone from the north side of the wall, where the archer had hung them. He found her in the hall, in the queue for the soup, with them on. She had thought that they looked like hers, she said.` },
  { id: 'ppl_laces2', group: 'people', pri: 1, when: all(quenched, did('wrong_way', 'post')), scene: 'wall', title: 'By their laces',
    text: `In the morning the shoes had gone from the north side of the wall, where the archer had hung them. She was sitting underneath. She had got one of them on, and was holding the other.` },
  { id: 'ppl_amos', group: 'people', pri: 1, when: all(candles, home, did('what_did_you_get', 'tell'), has('liora_fire')), scene: 'hall', title: 'You don\'t get that',
    text: `The man from Skelby came back in the spring. He had a girl with him, of about ten. One of his four had got up that night, and walked. He went straight to Liora, and stood in front of her, and it took him some time. "Amos," he said. "It's Amos."` },
  { id: 'ppl_aired', group: 'people', pri: 1, when: all(woke, did('what_did_you_get', 'land')), scene: 'village', title: 'Skelby',
    text: `One of the four from that table had got up, on the tenth night, and walked. She came up the road to Skelby in the last of the snow. The door was open. He had lit a fire in every house up there, every night, in turn, for years. She said that it was very well aired.` },
  { id: 'ppl_bell', group: 'people', pri: 1, when: all(quenched, did('what_did_you_get', 'land')), scene: 'farm', title: 'Skelby',
    text: `The man from Skelby wrote to the keep. He had all of it, he said, and it was aired, and it seemed a waste. Did they know of anybody? There are fourteen families up there now. There is a school. He rings the bell for it, and he has a voice that was made for calling cows, and doesn't need the bell.` },
  { id: 'ppl_square', group: 'people', pri: 1, when: all(won, has('square_boy')), scene: 'farm', title: 'When he was older',
    text: `The woman from the square told him when he was eleven. He went out, and walked round the pond for most of an afternoon. He has never been able to find out who it was. So he is polite to everybody, in case.` },
  { id: 'ppl_mill', group: 'people', pri: 1, when: all(good, did('one_more', 'go'), S => lastOne(S) === 'miller'), scene: 'farm', title: 'One mill',
    text: `There is a mill at Quernside again, with a new wheel. "One mill," it says over the door, and then your name. He had it painted from the back of his own hand. He hadn't washed it until the man came.` },
  { id: 'ppl_supper', group: 'people', pri: 1, when: all(good, did('two_hundred')), scene: 'snow', title: 'Four helpings',
    text: `They read out the watch from Lastlight once a year, all two hundred and six, with what each of them had for supper. When it gets to Stott, the whole yard says it together. Four helpings.` },
  { id: 'ppl_herald', group: 'people', pri: 1, when: did('one_herald', 'stay'), scene: 'hall', title: 'Both parts',
    text: `The herald in grey has learned to shout. It was always his brother who did the shouting, and he did the nodding. He practises in the yard, early, when he thinks that there is no one about. He does both parts.` },
  { id: 'ppl_coats', group: 'people', pri: 2, when: did('one_herald', 'peg'), scene: 'hall', title: 'Two coats',
    text: `The herald comes at midwinter, and takes his brother's coat down off the peg by the door, and tries it on, and hangs it up again. This year he went home in it.` },
  { id: 'ppl_prue_well', group: 'people', pri: 1, when: all(is('candles', 'quenched'), you, has('prue_praised')), scene: 'hearth', title: 'Well done',
    text: `Prue heard it from a carter, in the end. She came and stood in your doorway, with the folded paper in her hand. "You said well done," said Prue. She put it down on your desk, and went out.` },
  { id: 'ppl_prue_hair', group: 'people', pri: 2, when: all(is('candles', 'quenched'), you, has('prue_books')), scene: 'window', title: 'Only hair',
    text: `Prue came up with the almshouse accounts, on quarter day. She didn't ask what it was that she had done wrong. She had found another white one, she said, and she hadn't been near a fire for years. "So it was only hair," said Prue.` },
  { id: 'ppl_prue_sits', group: 'people', pri: 2, when: all(good, has('prue_knows')), scene: 'kitchen', title: 'All those mornings',
    text: `Prue still gets up in the dark. She doesn't go down to the fire. She goes across to the almshouse, and sits with whoever is awake. It wasn't wasted, she says, all those mornings. She had got very good at it.` },
  { id: 'ppl_nan', group: 'people', pri: 2, when: all(woke, did('own_eyes')), scene: 'farm', title: 'The geese',
    text: `The rider's nan came in with her good shawl on, and wanted to know who had been seeing to the geese. He had. He can't stand geese. He had done it every morning since, he told her, and they had bitten him every morning, and there were two more of them than there used to be.` },
  { id: 'ppl_wood', group: 'people', pri: 1, when: all(good, has('buckle_asked'), not(has('buckle_gone'))), scene: 'kitchen', title: 'What he was carrying',
    text: (S, c) => `Buckle has remembered what he was carrying. It was firewood. It was for the King's room, at Eskarne, on the night that it all went out. ` + (woke(S, c) ? `In the spring he walked up there with an armful of it, and knocked, and apologized for the delay.` : `On the Sunday he took an armful of it across to the stable, and knocked, and apologized for the delay.`) },
  { id: 'ppl_eggs', group: 'people', pri: 2, when: all(good, did('cooks_thursday')), scene: 'kitchen', title: 'The man who brings the eggs',
    text: `Cook's husband still brings the eggs. He lives in the kitchen now. He goes out by the front door with the basket, and all the way round the house, and knocks.` },
  { id: 'ppl_hal', group: 'people', pri: 2, when: all(good, has('hal')), scene: 'wall', title: 'Hal',
    text: `They found Hal in the morning, asleep, across the north gate, with his back against the bolt and his silver penny round his neck. He hadn't made up his mind, he told them. He had only lain down to think.` },
  { id: 'ppl_knives', group: 'people', pri: 2, when: has('pantry_man'), scene: 'kitchen', title: 'In knives',
    text: `The boy who used to sit on the stool in the kitchen has started school. He tells everybody that his father was in knives. He still is, says Cook. You should see what he can do with an onion.` },
  { id: 'ppl_thieves', group: 'people', pri: 2, when: all(good, did('the_song')), scene: 'village', title: 'The seventeenth verse',
    text: `They have had to write another verse for the song. It doesn't scan, and it isn't as good as the first sixteen. It is the only one that everybody knows.` },
  { id: 'ppl_sheep', group: 'people', pri: 2, when: all(good, did('no_one_came')), scene: 'snow', title: 'The watch book',
    text: `The watch book from Lastlight has got very dull. The last entry worth reading is from the first winter after. "Shape on the last hill," it says. "Went out to see. It was a sheep. Brought it in."` },
  { id: 'ppl_lettuce', group: 'people', pri: 2, when: all(good, has('girls', 'helmets')), scene: 'farm', title: 'Forty small helmets',
    text: `The forty small helmets are in the almshouse garden, upside down, with lettuces in. They do well there. The smith had put something soft in the bottom of each one.` },
  { id: 'ppl_flour', group: 'people', pri: 2, when: all(good, has('girls', 'flour')), scene: 'feast', title: 'Grandfather',
    text: `Once a year forty young women sit down to dinner together at Harrowdale, with flour on their heads. They call one another Grandfather. Their husbands aren't asked.` },
  { id: 'ppl_ducks', group: 'people', pri: 2, when: all(good, has('girls', 'ditch')), scene: 'farm', title: 'Ducks',
    text: `The ditch has water in it now, and ducks. On summer evenings they sit all along the edge, with their feet in, looking north. There isn't anything to see. It is what they like about it.` },
  { id: 'ppl_rules', group: 'people', pri: 2, when: all(good, has('children', 'home')), scene: 'farm', title: 'The rules',
    text: `The children still play the game that they made up that night, behind the doors. You have to be very quiet, and hold on to whoever is next to you. It has never been explained how you win.` },
  { id: 'ppl_kings', group: 'people', pri: 3, when: all(good, has('children', 'crypt')), scene: 'crypt', title: 'Good night',
    text: `The children who slept in the crypt know all the kings by name. There is a small one who still goes down there, on the way to bed, and says good night to each of them, in order, and doesn't leave out the last one.` },
  { id: 'ppl_ladder', group: 'people', pri: 2, when: all(good, has('wick', 'woke')), scene: 'window', title: 'The ladder',
    text: `Wick goes up to the north window with the ladder, every night, to see to the lamp. He is a head taller than it needs him to be. He still won't have anybody hold it for him.` },
  { id: 'ppl_lent', group: 'people', pri: 2, when: all(good, has('doors_in')), scene: 'wall', title: 'One door',
    text: `The people with the doors have gone home, and taken them. They left you one. It is in the south wall, shut, with nothing behind it but stone. People knock on it as they go past.` },
  { id: 'ppl_red', group: 'people', pri: 2, when: quenched, scene: 'field', title: 'A slightly different red',
    text: `By the south wall there was a hod of bricks, put down very neatly, and a man sitting beside it. There were enough for about a yard. Hob has built them into the wall at that place. He did the pointing twice. They are a slightly different red.` },
  { id: 'ppl_forge', group: 'people', pri: 2, when: has('bellows_boy'), scene: 'farm', title: 'The smith at Harrowdale',
    text: `The smith at Harrowdale has a Varkald accent. He came there at sixteen, with a pair of bellows, and a widow showed him where the forge was. It is his now. He asked her once if he could go home. She had thought that he knew.` },
  { id: 'ppl_turnips', group: 'people', pri: 2, when: has('corwin_farmer'), scene: 'farm', title: 'Second prize',
    text: `Red Corwin took second prize for turnips, at the Harrowdale show. Every year since then, on the night before, he has had the judge's house surrounded. It is only habit. He has never taken first.` },
  { id: 'ppl_buttons', group: 'people', pri: 3, when: all(good, has('piers_stayed')), scene: 'kitchen', title: 'One button',
    text: `You can tell anybody who was at Cinderfell that winter. There is one button on his coat that doesn't match. Sergeant Piers only ever plays for buttons, and he still can't bluff.` },
  { id: 'ppl_buttons2', group: 'people', pri: 2, when: has('piers_coat'), scene: 'kitchen', title: 'Eight buttons',
    text: (S, c) => (you(S, c) ? `You found them in the end, in the pocket of an old coat, and sent them to Tollgate: eight buttons, plain horn.` : `They were in the pocket of your winter coat, and somebody sent them on to Tollgate: eight buttons, plain horn.`) + ` They came back by return. He had lost them fair, says Sergeant Piers.` },
  { id: 'ppl_fourpence', group: 'people', pri: 3, when: did('bridge_won', 'give'), scene: 'field', title: 'On Harrow bridge',
    text: `There is a saucer on Harrow bridge, with fourpence in it. It has been there since your first battle. Everybody knows whose it isn't. Once there was fivepence.` },

  // ------------------------------------------------ north: the hermit, and whoever comes to the last hill
  { id: 'nor_home', group: 'north', when: woke, scene: 'ruin', title: 'The caretaker',
    text: `A good many of them were from Eskarne. They have gone home, to see to the roofs. There is an old man up there who seems to know where everything is. They think that he must have been the caretaker. He hasn't corrected them.` },
  { id: 'nor_names', group: 'north', when: quenched, scene: 'snow', title: 'Their names',
    text: `The hermit went round the yard at first light, with a lantern, and said their names. It took him two days. He didn't have to ask for one of them.` },
  { id: 'nor_light', group: 'north', when: tyrant, scene: 'snow', title: 'Plenty of light',
    text: `The hermit had walked behind them for twenty years, so that none of them should be on their own when they lay down. He saddled the bay mare himself, that night, and went home. There was plenty of light to see by.` },
  { id: 'nor_beds', group: 'north', when: is('ash'), scene: 'window', title: 'The old nursery',
    text: `They didn't stay. By the spring they had gone again, and all the doors were standing open. Nothing had been broken. Nothing had been taken, either. Upstairs, in the old nursery, both of the beds had been turned down.` },
  { id: 'nor_known', group: 'north', when: all(lost, revealed, lampLit), scene: 'window', title: 'In case it is a tradition',
    text: `The new people don't know what the lamp is for. They have kept it going, in case it is a tradition. At first snow she comes as far as the last hill, and looks at it. She has no way of knowing that it isn't you.` },
  { id: 'nor_dark', group: 'north', when: all(lost, revealed), scene: 'snow', title: 'The last hill',
    text: `She still comes, at first snow. There isn't a lamp. She stands on the last hill all night, facing the place where it was. In the morning there are two bare patches there, side by side, each about the length of your hand.` },
  { id: 'nor_feet', group: 'north', when: all(lost, lampLit), scene: 'window', title: 'Under the north window',
    text: `Somebody goes on lighting the lamp in the north window. Nobody has told them to. At midwinter there are footprints underneath it, in the snow, one pair. They are quite small, and they are bare.` },
  { id: 'nor_trodden', group: 'north', when: lost, scene: 'window', title: 'Under the north window',
    text: `At midwinter there was a place under the north window where the snow had been trodden flat. Whoever it was had stood there all night, by the look of it, with no shoes on. There used to be a lamp up there, said the porter. You had it put out.` },

  // ------------------------------------------------ liora
  { id: 'lio_candles', group: 'liora', when: all(candles, home), scene: 'village', title: 'Her cloak',
    text: `It was Liora who thought of the neighbours. If everybody had got to be cold on the same night, she said, they might as well be cold in one room. She goes to a different house every year. She has never once remembered to bring her cloak home.` },
  { id: 'lio_gone', group: 'liora', when: all(candles, S => !!S.liora && S.liora.role === 'dead'), scene: 'kitchen', title: 'From the beginning',
    text: `You'd had a long time to think how you would tell your mother about Liora. You did it badly. She asked you what she had been like. You began at the beginning, with the hat, and you were still going when it got light.` },
  { id: 'lio_burned', group: 'liora', when: burned, scene: 'window', title: 'The almshouse keys',
    text: `Her room is as she left it, which is to say that it is a disgrace. The almshouse keys have never been found. It has had to be left open ever since.` },
  { id: 'lio_boots', group: 'liora', when: all(is('kindling'), home, S => bond(S) >= 3), scene: 'kitchen', title: 'By the kitchen door',
    text: S => `They found your boots under the north window, side by side. They are by the kitchen door now, next to hers. ` + (chose(S, 'walnuts_2') === 'truth' ? `She doesn't sleep in hers any more.` : `They aren't to be cleaned.`) },
  { id: 'lio_hat', group: 'liora', when: all(is('kindling'), home), scene: 'hall', title: 'Your hat',
    text: `The man with the bricks still had your hat. He came down to the keep, in the spring, to give it back, and Liora told him to keep it. She has asked him to wear it where she can see it.` },
  { id: 'lio_woke', group: 'liora', when: all(quenched, home, has('liora_fire'), cure), scene: 'kitchen', title: 'What it had mended',
    text: `That night Liora fell asleep, and would not wake. You knew what to do. Wood, soup, somebody always talking. You had lost your voice by the time that the snowdrops were over. She had heard all of it, she said. You had got the goose wrong. And who had been doing the almshouse?` },
  { id: 'lio_slept', group: 'liora', when: all(quenched, home, has('liora_fire')), scene: 'window', title: 'What it had mended',
    text: `That night Liora fell asleep, with her boots on, and would not wake. It was the last thing in that house that the fire had mended, but one. She had red cheeks. She looked so well.` },
  { id: 'lio_winning', group: 'liora', when: all(quenched, home), scene: 'kitchen', title: 'Open all night',
    text: `Liora keeps the almshouse open all night, through the six weeks. She says that it is for the poor. The poor have pointed out that she is always in there herself, with a bowl of walnuts, winning.` },
  { id: 'lio_left', group: 'liora', when: all(tyrant, S => !!S.liora && S.liora.role !== 'dead'), scene: 'kitchen', title: 'The bowl',
    text: `She went that same night, on foot. The only thing she took was the walnut bowl. You have had a better one made.` },
  { id: 'lio_wed', group: 'liora', when: all(won, S => !!S.liora && S.liora.role === 'wed'), scene: 'window', title: 'By every post',
    text: `Liora writes to you from her husband's house, every week, and there is always one walnut in it. It has taken you two years to lose this game. You are nearly there, she says.` },
  { id: 'lio_ash', group: 'liora', when: all(is('ash'), home), scene: 'harbour', title: 'Bread at Reedwick',
    text: S => `Liora got eleven hundred people out by the south gate, in their nightshirts. ` + (shutIn(S) ? `The army that lay there moved its carts apart, and let them by. ` : ``) + `She had told them that there was bread at Reedwick. By the time that they got there, there was.` },
  { id: 'lio_rising', group: 'liora', when: all(is('rising'), home), scene: 'village', title: 'The new roof',
    text: `Liora went with you as far as the gate, and then went back for the almshouse. She ran it for two years before anybody thought of asking who was paying. It was the silver. She had started with the spoons.` },
  { id: 'lio_front', group: 'liora', when: all(is('rising'), S => !!S.liora && S.liora.role === 'rebel'), scene: 'farm', title: 'She wouldn\'t have it',
    text: `They offered Liora the chair, and she wouldn't have it. She has been asked every spring since. She does the job, she says, and that's not the same thing. There is a bowl on the table in the almshouse, with five in it. It is still your move.` },
  { id: 'lio_daggers', group: 'liora', when: all(is('daggers'), home), scene: 'council', title: 'Whom to thank',
    text: `They went up that same night, and offered it to Liora, with their cuffs still wet. She was charming about it. She asked if she might have a list of everybody who had helped, so that she would know whom to thank. They wrote it out for her.` },
  { id: 'lio_pyre', group: 'liora', when: all(is('pyre'), home), scene: 'shrine', title: 'By heart',
    text: `They had expected Liora to scream. She stood at the front, with her hat off, and went round their faces, one at a time, as you would if you were learning something by heart. A good many of them have moved away since.` },
  { id: 'lio_bank', group: 'liora', when: all(is('bankrupt'), home), scene: 'council', title: 'Promoted',
    text: `Liora has taken a job at the bank. She began on the front desk, and she has been promoted three times. They think the world of her. There is a small sum every month that they can't account for, and the almshouse has a new roof.` },
  { id: 'lio_famine', group: 'liora', when: all(is('famine'), home), scene: 'kitchen', title: 'Under a plate',
    text: `Liora had gone in the autumn, with the last of the children. She left you her share in the pie cupboard, under a plate, where you wouldn't find it until you were really looking. It was half a loaf, and five walnuts, in a row.` },
  { id: 'lio_conquered', group: 'liora', when: all(is('conquered'), home), scene: 'hall', title: 'Suitable',
    text: `They have been trying to find a husband for Liora, to settle her. Three have been up to see her, all very steady men. One of them has gone into a monastery. She sent him off with sandwiches.` },
  { id: 'lio_road', group: 'liora', when: all(lost, S => !!S.liora && S.liora.role === 'rebel'), scene: 'snow', title: 'The first milestone',
    text: `Liora heard it from a carter. She got the pony out, and rode all night, as far as the first milestone. You can see the house from there. She sat on him until it was too dark to make out which window it was.` },

  // ------------------------------------------------ mother
  { id: 'mot_off', group: 'mother', when: woke, scene: 'crypt', title: 'In his handwriting',
    text: (S, c) => (candles(S, c) || burned(S, c) ? `You took your mother down to see him.` : home(S) ? `Liora took your mother down to see him.` : `Cook took your mother down to see him.`) +
      ` She read the stone. She read his letter, all of it, holding it close to the lamp, and asked if anybody had a pencil. Then she said that she would like to be left alone with him for a bit. You could hear her from the top of the stair. She was telling him off.` },
  { id: 'mot_lamp', group: 'mother', when: quenched, scene: 'crypt', title: 'The other tomb',
    text: `There is somebody in your mother's tomb now. Hob seated the slab himself, and wouldn't take anything for it. They put the shawl back round her. They put in a lamp, too, lit, with enough oil for nine nights.` },
  { id: 'mot_slab', group: 'mother', when: tyrant, scene: 'crypt', title: 'The other tomb',
    text: `Hob the mason came to ask what he should do about the slab on your mother's tomb. It was still on the floor. He had his hat in his hands. You told him to put it back as it was. "Yes, {grace}," said Hob. "Shall I put anything in it?"` },

  // ------------------------------------------------ ruler: the last page
  { id: 'rul_candles', group: 'ruler', when: all(candles, home), scene: 'kitchen', title: 'That left five',
    text: S => `Your mother didn't want to talk about it. She wanted to know about the pony, and who had cut your hair, and whether you had been eating. ` + (flag(S, 'called_her') ? `She had heard you shout, she said, that time on the ridge. ` : ``) +
      `After supper the three of you sat down in the kitchen with the bowl. She looked at the nuts for a while, and then at Liora, and took two. That left five.` },
  { id: 'rul_candles2', group: 'ruler', when: candles, scene: 'kitchen', title: 'That left five',
    text: S => `Your mother didn't want to talk about it. She wanted to know about the pony, and who had cut your hair, and whether you had been eating. ` + (flag(S, 'called_her') ? `She had heard you shout, she said, that time on the ridge. ` : ``) +
      `After supper the two of you sat down in the kitchen with the bowl. She looked at the nuts for a while, and took two. That left five. "Who do you think taught her?" said your mother.` },
  { id: 'rul_burned', group: 'ruler', when: burned, scene: 'window', title: 'From the other side',
    text: `Your mother asked you once where Liora was. You told her. She didn't say anything, then or ever. She sees to the lamp in the north window herself now, every night, and nobody else is to touch it. She knows what it looks like, she says, from the other side.` },
  { id: 'rul_oil', group: 'ruler', when: all(is('kindling'), home), scene: 'window', title: 'Twelve gold a winter',
    text: `The steward comes about the oil at every first snow. There is nobody out there now, he says, and it is twelve gold a winter. The Queen has never once let him finish. Somebody small asked her what it was for, then, if there was no one to see it. "It's to say that we're still breathing," says Liora.` },
  { id: 'rul_chair', group: 'ruler', when: is('kindling'), scene: 'hall', title: 'After the committee has gone',
    text: `There is a woman who comes into the hall in the evenings, when the committee has gone home. She trims the wick with her fingers, and draws up a stool, and tells the lamp what there was for supper, and who is courting. Then she says good night to it. She calls it by your name.` },
  { id: 'rul_list', group: 'ruler', when: all(quenched, cure, S => est(S, 'commons') >= 35), scene: 'window', title: 'Whose turn it was',
    text: S => `You had been cold since the last bucket. You had thought that it was the water. In the spring you fell asleep at your desk, and would not wake. They didn't have to be told what to do. There was a list on your door, of whose turn it was, and it went all the way down the stair. On the seventieth night you told ` + (home(S) ? `Liora` : `a tanner from Tallow Row`) + ` that ` + (home(S) ? `she` : `he`) + ` had got the ending wrong.` },
  { id: 'rul_one', group: 'ruler', when: all(quenched, cure), scene: 'window', title: 'Whose turn it was',
    text: S => `You had been cold since the last bucket. In the spring you fell asleep at your desk, and would not wake. There was a list on your door, of whose turn it was to sit with you. ` + (home(S)
      ? `It had one name on it, seventy times. By the end she had lost her voice, and was doing it with a spoon and a saucepan. You opened your eyes, and Liora hit you with the hat.`
      : `It had one name on it, seventy times, and it was Cook's. She had told you about the goose so often that she had begun to change it. You opened your eyes. There was no dog in it, you said.`) },
  { id: 'rul_row', group: 'ruler', when: quenched, scene: 'crypt', title: 'What it had mended',
    text: S => `You had been cold since the last bucket. You had thought that it was the water. In the spring you fell asleep at your desk, and would not wake. They put you to bed in a cool room, and kept it quiet, because that was the rule. You are at the end of the row, next to him. ` + (home(S) && !flag(S, 'liora_fire') ? `Liora` : `Cook`) + ` has a lamp lit down there, at first snow, every year.` },
  { id: 'rul_warm', group: 'ruler', when: tyrant, scene: 'window', title: 'Very warm',
    text: `At ninety you danced at Harrowdale. At a hundred and ten you buried the last person who had called you by your name. It is very warm. Some nights you go up to the north window, and stand there, and look out. You couldn't say what it is that you are looking for.` },
  { id: 'rul_drakespire', group: 'ruler', when: all(is('rising', 'bankrupt', 'conquered'), S => holder(S) !== 'dravane', there('dravane'), S => !!flag(S, 'seraphine_close')), scene: 'drake', title: 'Cheaper to keep',
    text: `She came for you in the end, by the window, with a coat. "I've worked it out," said Seraphine. "It costs a good deal less to keep you than to fight them." You live at Drakespire now. The dragon pretends that he can't tell you apart from the furniture. He sleeps under your window.` },
  { id: 'rul_ash', group: 'ruler', when: is('ash'), scene: 'waste', title: 'In the middle of something',
    text: `A drover swears that he saw you. It was two winters afterwards, at dusk, a long way north, among a great many others. He took his hat off. You didn't look up, he says. You looked like somebody who was in the middle of something.` },
  { id: 'rul_rising', group: 'ruler', when: is('rising'), scene: 'window', title: 'Over the chandler\'s',
    text: S => `You have two rooms at Reedwick, over a chandler's, and another name. It is a good life. You have learned to cook an egg. Every year, at first snow, you put a lamp in the north window. ` + (revealed(S) ? `It is sixty miles too far south. You sit up with it all the same.` : `You have never been able to say who it is for.`) },
  { id: 'rul_daggers', group: 'ruler', when: is('daggers'), scene: 'crypt', title: 'What to put',
    text: `They laid you next to your father. The mason came to ask the lords what he should put. "Fell," they told him. He wrote it down. He had put that on the last one.` },
  { id: 'rul_pyre', group: 'ruler', when: is('pyre'), scene: 'kitchen', title: 'The girl with the torch',
    text: `The girl who was given the torch is a grandmother now. She has never had a fire in the house. In the winter she has all of them into the one bed with her, eleven of them, and tells them about you. There has not been a day's illness in that family.` },
  { id: 'rul_bankrupt', group: 'ruler', when: is('bankrupt'), scene: 'council', title: 'Item one',
    text: `The clerk who keeps the crown has got to know you. Once, while he was looking for the key, he asked you if it was heavy. Not now, you said. He made a note of it. He thought that some of it might have been taken out.` },
  { id: 'rul_famine', group: 'ruler', when: is('famine'), scene: 'kitchen', title: 'Two bowls',
    text: `The next year some of them came back, to see. The door was on the latch, and the floor had been swept. On the kitchen table there were two bowls, washed up, side by side. They couldn't think who would have had the other one.` },
  { id: 'rul_conquered', group: 'ruler', when: is('conquered'), scene: 'window', title: 'One thing out of the house',
    text: `They let you keep one thing out of the house. They had thought that it would be the sword. You asked for the bowl of walnuts from the kitchen. The guard on your door is called Dob, and he had never played before. He has stopped leaving you four.` },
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
  { id: 'forsworn', when: S => oaths(S, 'broken') >= 3, text: 'the Forsworn' },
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
  { id: 'walked', when: is('rising'), text: 'the Walked Out' },
  { id: 'lost', when: is('ash'), text: 'the Lost' },
  { id: 'remembered', when: () => true, text: 'the Remembered' },
];
