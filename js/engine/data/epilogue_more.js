// More pages for the end of a reign: what became of the kingdom itself, what the years of getting ready were for,
// and the people whom a reign could end without a word about. Same shape as SLIDES in epilogue.js. Spoilers throughout.
import { burnt, flag, chose, revealed, status, who, lampLit, gateBroken, gotIn } from './storylib.js';
import { PROVINCES } from './provinces.js';
import { sortOf } from './places.js';

const is = (...l) => (S, c) => l.indexOf(c.ending) >= 0;
const good = is('candles', 'kindling', 'quenched'), won = is('candles', 'kindling', 'quenched', 'tyrant'), lost = (S, c) => !won(S, c);
const woke = is('candles', 'kindling'), quenched = is('quenched'), tyrant = is('tyrant'), candles = is('candles');
const all = (...l) => (S, c) => l.every(x => x(S, c));
const any = (...l) => (S, c) => l.some(x => x(S, c));
const not = x => (S, c) => !x(S, c);
const has = (k, v) => S => (v === undefined ? !!flag(S, k) : flag(S, k) === v);
const did = (card, ...o) => S => (o.length ? o.indexOf(chose(S, card)) >= 0 : !!chose(S, card));
// others had taken the crown, and the mist stood before the city already: it had been told for the end of that same season
export const emptied = (S, c) => lost(S, c) && !is('ash', 'famine')(S, c) && !!(S.grey && S.grey.due && S.grey.due.cinderfell !== undefined);
const cure = S => ['warm_house', 'liora_nursed', 'liora_bark', 'doors_taught', 'buckle_warm'].some(k => !!flag(S, k));
const burned = (S, c) => c.ending === 'kindling' && !!flag(S, 'liora_burned');
// is the ruler still alive, years after?
const you = (S, c) => candles(S, c) || tyrant(S, c) || burned(S, c) || (quenched(S, c) && cure(S)) || ['rising', 'bankrupt', 'conquered'].indexOf(c.ending) >= 0;
const sits = (seat, person) => S => who(S, seat) === person;
const there = h => S => !!status(S, h);
const T = S => (S.traitor && S.traitor.seat) || 'chancellor';
const judged = (seat, ...fates) => S => T(S) === seat && fates.indexOf(flag(S, 'judged')) >= 0;
const close = S => !!flag(S, 'seraphine_close') || !!flag(S, 'wed_seraphine');

// ---------------------------------------------------------------------------------------- the map
const MINE = ['cinderfell', 'harrowdale', 'lastlight'], WASTE = ['eskhold', 'palefen', 'solmere'];
const prov = (S, p) => (S.prov && S.prov[p]) || {};
const held = S => Object.keys(S.prov || {}).filter(p => S.prov[p].owner === 'player');
const holds = p => S => prov(S, p).owner === 'player';
const stat = (S, k) => (S.stats && S.stats[k]) || 0;
const falls = S => (S.grey && S.grey.falls) || [];
const day = S => (S.grey && S.grey.day) || null;
const ready = (from, to) => S => !!day(S) && day(S).ready >= from && day(S).ready < to;
const name = p => (PROVINCES[p] ? PROVINCES[p].name : p);
const names = l => (l.length < 2 ? l.map(name).join('') : l.slice(0, -1).map(name).join(', ') + ' and ' + name(l[l.length - 1]));
// taken by this ruler from somebody who lived there, and still held
const won1 = S => held(S).filter(p => MINE.indexOf(p) < 0 && WASTE.indexOf(p) < 0);
// yours at the beginning, and now the Grey's, or another house's
const toGrey = p => S => prov(S, p).owner === 'grey';
const FLAG = { varkald: 'Varkald', merrow: 'Merrow', dravane: 'Dravane', hollin: 'Hollin', sarn: 'Sarn', lanternford: 'Lanternford', stonekin: 'Stonekin', fens: 'Fenland' };
const toHouse = p => S => !!FLAG[prov(S, p).owner];
// yours, lost, and yours again
const back = S => ['harrowdale', 'lastlight'].filter(p => prov(S, p).owner === 'player' && (!!prov(S, p).was || falls(S).some(f => f.p === p && f.from === 'player')))[0] || null;
const sacked = S => held(S).concat(Object.keys(S.prov || {})).filter(p => prov(S, p).how === 'sack' && prov(S, p).owner !== 'grey' && WASTE.indexOf(p) < 0)[0] || null;
const spared = S => won1(S).filter(p => prov(S, p).how === 'spare' && p !== 'irontor' && sortOf(p) !== 'land')[0] || null;      // a walled place whose lord kept his chair; at Irontor somebody paid for it
// the town that the dragon was asked to burn is only in the chronicle
const north = S => ['highdelve', 'saltreach', 'heronsquay', 'lastlight', 'harrowdale'].filter(p => toGrey(p)(S));

export const MORE_SLIDES = [
  // ------------------------------------------------ map: what the years of getting ready were for
  { id: 'map_low', group: 'map', of: 'ready', pri: 1, when: all(won, ready(0, 40)), scene: 'village', title: 'The baker of Dyers\' Row',
    text: `On the last night the wall was too low behind Dyers' Row, a poor street in your city. Everybody had known it since autumn. That is where the cold ones came in. In the morning the baker there baked sixty loaves, as always. By noon he had sold twenty-two. So he went and knocked on doors. Nobody opened. After the sixth house he stopped knocking.` },
  { id: 'map_mid', group: 'map', of: 'ready', pri: 1, when: all(won, ready(40, 70)), scene: 'window', title: 'The names of the dead',
    text: `Your city got through the last night, but a great many of your people died. At midsummer their names were read out in the castle yard. It took the whole morning. A small boy at the front held up a finger for every name that he knew. When he had no fingers left, the man who was reading saw it, and had to stop.` },
  { id: 'map_high', group: 'map', of: 'ready', pri: 1, when: all(won, ready(70, 101)), scene: 'village', title: S => (chose(S, 'due_shield') === 'wall' ? 'How Dyers\' Row was saved' : 'How Tallow Row was saved'),
    text: S => `You had prepared your city well for the last night. In ` + (chose(S, 'due_shield') === 'wall' ? `Dyers' Row, a poor street below your wall,` : `Tallow Row, your poorest street,`) + ` they had practised all winter who would carry whose grandmother. When the bell rang, everybody was in the cellars within minutes. Three hundred and six people lived there. In the morning three hundred and one came up again. The other five had died on the wall.` },
  { id: 'map_fell', group: 'map', of: 'ready', pri: 1, when: all(is('ash'), S => !!day(S) && (day(S).result === 'lost' || !!flag(S, 'walls_fell'))), scene: 'snow', title: 'Who got out of the city',
    text: `On the last night the wall of your city held until five in the morning. By then eleven hundred people had got away over the south bridge. A woman in the last cart wrote down all their names. She left the first page for the names of the soldiers on the wall. It is still empty. Nobody who is alive knew what they were called.` },
  { id: 'map_wall', group: 'map', of: 'ready', pri: 2, when: all(lost, not(is('ash')), not(emptied), S => !day(S) && prov(S, 'cinderfell').fort >= 2), scene: 'wall', title: 'What became of your north wall',
    text: `You had the north wall of your city built up, high and strong. Two masons died in the work, a father and his son, when a crane broke. Their names are cut into it, low down. The people who came after you never read them. They broke a hole in the wall for the cows, and built a pigsty from the stones.` },

  // ------------------------------------------------ towns that were given up, and days before other people's walls (events/sieges.js)
  { id: 'map_beacon', group: 'map', of: 'lastlight', pri: 1, when: all(woke, has('beacon_left')), scene: 'wall', title: 'Who kept the fire burning',
    text: `When you gave up Lastlight, your fort in the north, you left its signal fire burning. There was wood for two nights, but it never went out. The cold ones had kept it going. They had also written in the watch book, every night in a different handwriting. The last line said: "All quiet. Your soldiers can come home."` },
  { id: 'map_seed', group: 'map', of: 'harrowdale', pri: 1, when: all(good, has('seed_stored')), scene: 'farm', title: 'The seed goes home',
    text: `When you gave up Harrowdale, its farmers saved only their seed, and you kept it for them. Each sack had its field's name on it. When the mist had gone, they sowed each one where it belonged. One said "Grandfather's, along the wall". Nobody was left who knew which wall. So they sowed it along all of them, and it comes up every spring.` },
  { id: 'ppl_inn', group: 'people', of: 'inn', pri: 1, when: all(good, has('inn_letter')), scene: 'kitchen', title: 'The old people at the inn',
    text: (S, c) => `When you gave up a town, thirty old people stayed behind in the inn. You gave them a letter that said it was their own choice. ` + (woke(S, c)
  ? `They froze there, and walked with the cold ones. Now all thirty are alive again, and back at the inn. Your letter still hangs there. They are arguing about whose turn it was to watch the fire.`
  : `After the last winter your letter still hung over the bar, beside a list of whose turn it was to watch the fire. The wood had run out at midwinter. But they had gone on taking turns until spring.`) },
  { id: 'ppl_keys', group: 'people', of: 'keys', pri: 1, when: all(good, has('keys_hung')), scene: 'hall', title: 'Eleven keys on the wall',
    text: `When you had to give up a town, its people locked their doors, and you hung their four hundred keys in your hall. Now the road is open again. Family after family came, took its key from the nail, and went home. Eleven keys are still hanging there. Their owners are dead. When somebody opens the door, you can hear the keys move.` },
  { id: 'ppl_apron', group: 'people', of: 'keys', pri: 1, when: all(good, has('keys_truth')), scene: 'dawn', title: 'The woman with the key',
    text: `When you had to give up a town, its people locked their doors. You told them that they might never go back. One woman kept her key in her apron all the same. Now the road is open again, and she was the first to go home. Her door was stuck. She turned the key, lifted the door a little, and pushed.` },
  { id: 'ppl_goose', group: 'people', of: 'goose', pri: 2, when: all(good, you, has('danced_twice')), scene: 'feast', title: 'The grandmother\'s goose leg',
    text: `Once, during a siege, you went to a wedding in the enemy's town, and danced twice with the bride's grandmother. She was eighty-four, and wanted peace while she could still chew. Every year on the wedding day she sends you a goose leg. There is always a bite out of it. She wants you to know that she still can.` },
  // ------------------------------------------------ map: Harrowdale and Lastlight
  { id: 'map_burned', group: 'map', of: 'harrowdale', pri: 1, when: all(won, has('stand', 'burned')), scene: 'burning', title: 'The old man in the last barn',
    text: `To slow down the cold ones, you had the whole valley of Harrowdale burned. You rode through it yourself, to see that nobody was left behind. But an old man died in the last barn. His daughter thought that he had left with the neighbours, and the neighbours thought that he was with her. She wrote to your castle that it was nobody's fault.` },
  { id: 'map_bridge', group: 'map', of: 'harrowdale', pri: 1, when: all(woke, toGrey('harrowdale')), scene: 'field', title: 'The mayor of Harrowdale',
    text: `On the night when the mist took Harrowdale, the mayor ran across the river and pulled up the bridge behind him. Thirty of his neighbours were still on the other side. They became cold ones. Later they woke up with all the others, and came home. He has built the bridge again. Every morning he meets them on it, and they say good morning.` },
  { id: 'map_doorpost', group: 'map', of: 'harrowdale', pri: 1, when: all(quenched, toGrey('harrowdale')), scene: 'village', title: 'New people in Harrowdale',
    text: `The mist had taken your valley of Harrowdale, and only six families ever came back. Strangers moved into the other houses. In one kitchen a girl found pencil marks on the door frame, with dates, where somebody had measured a child every year. The highest one came up to her shoulder. Her father was painting the kitchen that day. He painted around the marks.` },
  { id: 'map_lemons', group: 'map', of: 'harrowdale', pri: 1, when: all(tyrant, toGrey('harrowdale')), scene: 'farm', title: 'Lemon trees in Harrowdale',
    text: `The mist once took your farming valley, Harrowdale. Now the fire keeps it warm all year, and lemon trees grow there. Workers from the south pick the lemons. They sleep in the empty houses, where the beds were still made. They have been told that the people moved away. When they dig, they find bones. At night the foreman buries the bones again.` },
  { id: 'map_flag', group: 'map', of: 'harrowdale', pri: 1, when: all(not(tyrant), toHouse('harrowdale')), scene: 'farm', title: 'The farmers who still pay you',
    text: S => `Harrowdale was your farming valley. Now the flag of ${FLAG[prov(S, 'harrowdale').owner]} flies over it. But every autumn, after the harvest, somebody nails a bundle of barley to the new governor's door. It is the share of the harvest that used to go to you. In the third year the governor hanged two boys for it. In the fourth year there was barley on his door again.` },
  { id: 'map_streets', group: 'map', of: 'harrowdale', pri: 2, when: all(lost, toGrey('harrowdale')), scene: 'field', title: 'The children know the fields',
    text: `The mist took Harrowdale, your farming valley. Those of its people who got away live in huts outside a town in the south now. Their children can say the names of all the fields at home, in the right order, down the river. They learn that before they can read. The youngest were born in the huts. They have never seen Harrowdale.` },
  { id: 'map_bars', group: 'map', of: 'lastlight', pri: 1, when: all(woke, toGrey('lastlight')), scene: 'village', title: 'The bars on the doors',
    text: `In the village below Lastlight, your fort in the north, some people got up from the red sleep as cold ones. Their own families locked them in, with bars across the doors, and fled south. In spring they all came home, those who had fled and those who had been locked in. Nobody talked about it. Together they took down the bars and burned them.` },
  { id: 'map_latch', group: 'map', of: 'lastlight', pri: 1, when: all(quenched, toGrey('lastlight'), not(has('stand', 'lastlight'))), scene: 'wall', title: 'A page under a stone',
    text: `The mist took Lastlight, your fort in the north, and today only a shepherd lives there. On a table by the gate he found the last page of the watch book, under a stone. It said that everybody was leaving now, except for the old woman at the well, who wouldn't come. He has looked for her everywhere. He only found her cup.` },
  { id: 'map_plan', group: 'map', of: 'lastlight', pri: 1, when: all(tyrant, toGrey('lastlight')), scene: 'waste', title: 'A hundred and twelve bare places',
    text: `You sent a man to draw a map of Lastlight, your old fort in the north. It is warm there now. But by the road, in the high grass, he found a hundred and twelve bare places, each as long as a person. Cold ones had lain there when the fire took them. He drew them all. You made him draw it again, without them.` },
  { id: 'map_back', group: 'map', of: 'back', pri: 1, when: all(not(is('ash', 'conquered')), S => !!back(S)), scene: 'farm', title: 'Two stones by the road',
    text: S => `You lost ${name(back(S))}, and later you won it back. Two stones stand by the road there. One has the date on which it was lost. The other has the date on which you took it back, and the names of a hundred and seven soldiers. Every summer a man puts flowers by the first one. On the night it was lost he was away, selling a cow. His family was at home.` },

  // ------------------------------------------------ map: what this ruler took
  { id: 'map_well', group: 'map', of: 'sacked', pri: 1, when: S => !!sacked(S), scene: 'ruin', title: S => `The well at ${name(sacked(S))}`,
    text: S => `When you took ${name(sacked(S))}, you let your soldiers plunder it. They threw people down the well. Today there is a lid on it, nailed shut, and small children are told that it is dry. When they are twelve, their mothers take them there and tell them the truth. They tell them the names of the dead. Then they tell them yours.` },
  { id: 'map_great', group: 'map', of: 'size', pri: 1, when: all(won, S => held(S).length >= 8 && won1(S).length > 0), scene: 'council', title: 'The name on the school page',
    text: S => `You made your kingdom so large that it takes a week to ride across it. In ${name(won1(S)[won1(S).length - 1])}, which you conquered, schoolchildren write the name of your house at the top of every page. Their grandmothers had to write a different name there. They have told the children what it was, and never to say it to the teacher.` },
  { id: 'map_apart', group: 'map', of: 'size', pri: 1, when: all(lost, not(is('ash')), S => held(S).length >= 7 && won1(S).length > 0), scene: 'hall', title: 'The governor nobody told',
    text: S => `You had conquered a great kingdom, and when you fell, it broke apart within a month. In ${name(won1(S)[won1(S).length - 1])} your governor had ruled the people for you with sixty soldiers, and he had been cruel. He waited there for orders. Nobody had remembered to write to him. On the tenth day his own sergeant opened the gate, and let the townspeople in.` },
  { id: 'map_three', group: 'map', of: 'size', pri: 1, when: all(good, S => held(S).length === 3 && MINE.every(p => holds(p)(S)) && !stat(S, 'lost') && !stat(S, 'taken')), scene: 'farm', title: 'Three provinces, as before',
    text: `You were given three provinces, and you left three behind. You never lost one, and you never took one from anybody. Every summer a man walks along your border and paints the border stones white. In all the years of your reign he never had to move one. Now he takes his daughter with him. One day it will be her job, and she should know where they are.` },
  { id: 'map_drakespire', group: 'map', of: 'drakespire', pri: 1, when: all(not(is('ash', 'conquered')), holds('drakespire')), scene: 'drake', title: 'The dragon\'s old bed',
    text: `You took Drakespire, the castle where Queen Seraphine lived with her dragon. Your governor there sleeps on the ground floor. He only went up to her room once, in the first week. Outside the window there was a hollow in the stone, sixty feet long, where the dragon used to sleep. It was still warm. Every spring the governor asks for a different job.` },
  { id: 'map_quay', group: 'map', of: 'heronsquay', pri: 1, when: holds('heronsquay'), scene: 'harbour', title: 'The children in the bank\'s book',
    text: `When you took Heron's Quay, you got the books of Lady Ysolde's bank as well. Your clerks found a list of children in them. Their parents couldn't pay, so the children had to make ropes until the debt was gone. Some of them were fifty years old now. A clerk told them that they were free. Half of them asked him where to go.` },
  { id: 'map_lists', group: 'map', of: 'dawnspire', pri: 1, when: all(won, revealed, holds('dawnspire')), scene: 'shrine', title: 'The lists at Dawnspire',
    text: (S, c) => `You took Dawnspire, the holy city of Sarn. In the shrine your officers found lists of everybody who lived alone. For two hundred years the priests had let the fire take those people first. ` + (tyrant(S, c)
  ? `Most of the names were crossed off. The lists stand on the shelf behind your desk now, and you keep them up to date.`
  : `Now the lists lie on a table, and the door is always open. People come from far away and turn the pages. Most of them are looking for one name.`) },
  { id: 'map_irontor', group: 'map', of: 'irontor', pri: 1, when: all(won, holds('irontor')), scene: 'burning', title: 'Pay day at Irontor',
    text: `The captain who took Irontor for you now pays the workers there. One of them, a blacksmith, lost both his sons on the day when the castle fell. Every Friday he sits across the table from the captain, and they count out his pay together. In the fifth year he hit the captain in the face. The captain got up, and went on counting.` },
  { id: 'map_spared', group: 'map', of: 'spared', pri: 1, when: S => !!spared(S), scene: 'farm', title: 'The graves were dug already',
    text: S => `When you took ${name(spared(S))}, its people had already dug their own graves. But you let them live, and you let their lord stay. Many of them had cheered when your army came in. The lord wrote down their names. He waited until your last soldier was out of sight. Then he had everybody on his list killed. There were enough graves.` },
  { id: 'map_homeward', group: 'map', of: 'north', pri: 1, when: all(woke, S => north(S).length >= 2, not(toGrey('harrowdale')), not(toGrey('lastlight'))), scene: 'snow', title: 'The long way home',
    text: S => `The mist had taken ${names(north(S).slice(0, 2))}, and now it had lifted. All summer long, people who had fled walked home. As far as the bridge, every inn gave them bread for nothing. After the bridge there weren't any inns. There the road is marked by small heaps of stones. Those are graves. People had told them that it was too far.` },
  { id: 'map_post', group: 'map', of: 'north', pri: 2, when: all(lost, not(is('ash')), S => north(S).length >= 3), scene: 'waste', title: 'Letters to towns in the mist',
    text: S => `The mist has taken ${names(north(S).slice(0, 2))}, and nobody can send letters there any more. But people still write them, and the postmaster still takes them. He has filled two rooms. One woman brings a letter every Friday. He has told her that it will never arrive. She says that she knows, and pays him the penny.` },
  { id: 'map_street', group: 'map', of: 'dragon', pri: 1, when: all(has('dragon_used'), S => burnt(S) !== 'drownedfens' && prov(S, burnt(S)).owner !== 'grey'), scene: 'drake', title: 'The street without houses',
    text: S => (burnt(S) ? `You asked for Queen Seraphine's dragon, and he burned ${name(burnt(S))}.` : `You asked for Queen Seraphine's dragon, and he burned a whole town.`) + ` Today it has been built again, all except one street near the market. Nobody may build a house there. The stones of the road have melted together, and horses refuse to walk on them. When the dragon came, people had run out into this street to look at him.` },
  { id: 'map_grace', group: 'map', of: 'dragon', pri: 1, when: S => !!flag(S, 'dragon_burned') && holds(flag(S, 'dragon_burned'))(S) && !flag(S, 'burned_ploughed'), scene: 'drake', title: S => `Supper at ${name(flag(S, 'dragon_burned'))}`,
    text: S => `Queen Seraphine's dragon burned your town ${name(flag(S, 'dragon_burned'))}, while people were sitting at supper. The people there now eat fast, and never pray before a meal. A new priest scolded them for it. So an old man took him into the street, and asked him to say his prayer, slowly. Then he showed him how far the fire had got by the end of it.` },
  { id: 'har_blackmere', group: 'price', of: 'blackmere', pri: 1, when: all(good, did('harcourt_how')), scene: 'farm', title: 'The woman at Blackmere',
    text: `Lord Harcourt once ended a revolt at Blackmere by making each of its twenty-two houses choose one of its own people to hang. They pay their taxes on time now, and they never visit each other. In the last house lives a woman who had three sons. She chose one of them. The other two still live with her. They don't speak to her.` },

  // ------------------------------------------------ the man who helped
  { id: 'har_block', group: 'council', of: 'harcourt', pri: 1, when: has('harcourt_end', 'block'), scene: 'feast', title: 'Lord Harcourt\'s friends',
    text: `Lord Harcourt tried to lock you out of your own town, and you had him beheaded. You stood in the front row. Within a year some of the lords who had stood behind you were meeting for dinner, in his old house at Blackmere. He had been right about you, they agreed. He had only tried it too early.` },
  { id: 'har_wall', group: 'council', of: 'harcourt', pri: 1, when: all(won, has('harcourt_end', 'wall')), scene: 'wall', title: 'Harcourt\'s name on the wall',
    text: `Lord Harcourt betrayed you, and you sent him out to fight alone in front of the north gate. He died there. His name was cut into the wall, beside the others who fell. Years ago, at Blackmere, he had one person from every house hanged. Every spring a woman comes from there and scratches out his name. Then the mason cuts it in again.` },
  { id: 'har_south', group: 'council', of: 'harcourt', pri: 1, when: has('harcourt_end', 'south'), scene: 'harbour', title: (S, c) => (tyrant(S, c) ? 'Lord Harcourt comes back' : 'The Protector of the South'),
    text: (S, c) => (tyrant(S, c)
  ? `Lord Harcourt betrayed you, and you let him go away to the south. In the second winter three valleys stopped paying taxes. You remembered how quiet Blackmere had been, and sent for him. He came at once. Whenever there is a revolt now, he rides there, and two weeks later it's quiet. You used to ask him how he had done it.`
  : `Lord Harcourt betrayed you, and you let him go away to the south. He rules there now, and lives in a big house by the sea. The roads are safe, and everybody pays their taxes early. ` + (c.ending === 'ash' || emptied(S, c) ? `Those who got away from your city live there too. He has given every one of their houses a number. They don't know yet what it's for.`
    : `He likes to have guests from your capital. He wants to know who ` + (you(S, c) && good(S, c) ? `will rule there after you` : `rules there now`) + `, and if that person asks a lot of questions.`)) },
  { id: 'har_quietly', group: 'council', of: 'harcourt', pri: 1, when: all(lost, S => ['welcome', 'trusted', 'watched'].indexOf(flag(S, 'harcourt')) >= 0, not(has('harcourt_end'))), scene: 'hall', title: 'Lord Harcourt keeps the peace',
    text: (S, c) => `Lord Harcourt used to help you keep order. ` + (c.ending === 'ash' || emptied(S, c)
  ? `Two days before the ${c.ending === 'ash' ? 'city fell' : 'mist came'} he rode south, with seven carts, and told nobody. Now he takes care of those who got away. They have roofs, and bread, and the roads are safe. But first every family had to choose one of its own people. They won't say what for.`
  : (is('bankrupt', 'conquered')(S, c) ? `Now he helps the new people in your castle.` : c.ending === 'famine' ? `He followed your people to the south.` : `When you were gone, he moved into your castle.`) + ` Within a month even the poor people of Tallow Row were back at work. A clerk asked him how he had done it. "Quietly," said Harcourt. "Every house chose somebody to hang." The clerk comes from Tallow Row. He ran home to see who was still there.`) },
  { id: 'lor_hanged', group: 'people', of: 'lorimer', pri: 1, when: has('lorimer', 'hanged'), scene: 'wall', title: 'Captain Lorimer was hanged',
    text: (S, c) => `Captain Lorimer guarded your north gate for twenty years. You had her hanged because of a letter in her handwriting. ` + (flag(S, 'harcourt_end')
  ? `It was false. Lord Harcourt had written it, to get rid of her. One of her own guards had to hold the ladder. ` + (c.ending === 'ash' ? `He got out of the city alive, with the letter.` : `He has read the letter many times since then.`) + ` He still can't tell it from her real handwriting.`
  : c.ending === 'ash' ? `On the night when the city fell, the boy who sat on her stool had gone to look where the noise came from. She had never left that gate at night, not once in twenty years.`
  : `The gate book calls her a traitor. But on every page before that stand the words that she wrote each night: "Shut. All in." New guards learn from those pages how it's done. They always ask who she was.`) },
  { id: 'lor_kept', group: 'people', of: 'lorimer', pri: 1, when: all(won, has('lorimer', 'kept')), scene: 'wall', title: 'Captain Lorimer shuts the gate',
    text: `A letter once accused Captain Lorimer, who guarded your north gate, but you kept her. On the last night she had to shut that gate while people were still running toward it. For twenty years she had written in her book, "Shut. All in." That morning she wrote, "Shut. Seventeen out." Then she tried to give back her key. Nobody would take it.` },

  // ------------------------------------------------ council: the ones who sat with you
  { id: 'xos_ledger', group: 'council', of: 'osric', pri: 1, when: all(lost, not(is('ash', 'famine')), sits('chancellor', 'osric')), scene: 'council', title: 'Osric finishes his page',
    text: (S, c) => `On the day when you lost your kingdom, three men came for Osric, your chancellor. He asked them to wait, added up the last page, and started a clean one for whoever came next. They stood there until the ink was dry. ` + (c.ending === 'bankrupt' ? `One of them, a clerk from the bank, checked the numbers, and every one was right. Then he asked Osric for his keys.`
  : `One of them could read, and saw that every number was right. Then they took Osric outside and killed him.`) },
  // the night when the city fell. Of the three who may have done it nothing good is said alone, as long as nobody knows which of them it was
  { id: 'xos_cart', group: 'council', of: 'osric', pri: 1, when: all(is('ash'), has('judged'), sits('chancellor', 'osric')), scene: 'snow', title: 'Osric unloads the last cart',
    text: `Osric, your chancellor, had loaded the kingdom's account books onto the last cart, forty years of them. Then he saw how many people were still standing in the road. He took the books down again, one after another, and stacked them in the snow. Eleven children sat in their place. He stayed with the books. Somebody had to, he said.` },
  { id: 'xbr_bridge', group: 'council', of: 'brannoch', pri: 1, when: all(is('ash'), has('judged'), sits('marshal', 'brannoch')), scene: 'snow', title: 'Sir Brannoch on the south bridge',
    text: `On the night when your city fell, Sir Brannoch, your marshal, stood on the south bridge until the last cart was across. Two stable boys were with him, and he sent them after it. With his bad knee he would only hold everybody up, he said. The boys looked back once. He was putting his cloak around somebody who had no shoes on.` },
  { id: 'xil_drains', group: 'council', of: 'ilse', pri: 1, when: all(is('ash'), has('judged'), sits('whisperer', 'ilse')), scene: 'snow', title: 'Ilse goes back in',
    text: `Ilse, your spy, knew every way out of the city. On the night when it fell, she led people out through the old drains, forty at a time, and went back in for more. Nobody saw her come out after the sixth time. The castle dog got away. Every evening he sits down on the new wall in the south, and looks north.` },
  { id: 'xth_bench', group: 'council', of: 'thessaly', pri: 1, when: all(is('ash'), sits('warden', 'thessaly')), scene: 'hearth', title: 'Thessaly makes room',
    text: `Mother Thessaly, who looked after the magic fire, didn't run away. A kitchen boy saw her before he fled. The dead were coming down the stairs, hundreds of them, barefoot. She got up from her stool, as she did for every visitor. Then she pushed the bench closer to the fire, so that they could sit down.` },
  { id: 'xma_room', group: 'council', of: 'mara', pri: 1, when: all(is('ash'), sits('chancellor', 'mara')), scene: 'snow', title: 'Room for everybody',
    text: `Mara Quill, your chancellor, had counted the carts and the people, and knew that there were four hundred people too many. She told nobody. All night she stood at the south gate, laughing and shouting that there was room for everybody, so that nobody would push. Nobody pushed. When the last cart was full, she waved.` },
  { id: 'xco_contract', group: 'council', of: 'corwin', pri: 1, when: all(is('ash'), sits('marshal', 'corwin')), scene: 'snow', title: 'Until the end of the month',
    text: `Red Corwin, your marshal, was a mercenary, and no mercenary stays for a battle that is lost. On the night when your city fell, his men told him that it was time to go. He took out his contract and read it again. It ran until the end of the month, and it was only the twenty-sixth. So they stayed, all of them.` },
  { id: 'xta_game', group: 'council', of: 'tansy', pri: 1, when: all(is('ash'), sits('whisperer', 'tansy')), scene: 'snow', title: 'Who made no noise',
    text: `On the night when your city fell, Tansy, your spy, got nine children from Tallow Row out of it. None of them was hers. It was a game, she told them: whoever didn't make a sound until morning had won. They walked past the dead all night, hand in hand. When it got light, they asked her who had won. "All of you," said Tansy.` },
  { id: 'xan_book', group: 'council', of: 'ansel', pri: 1, when: all(is('ash'), sits('warden', 'ansel')), scene: 'hearth', title: 'The last line in Ansel\'s book',
    text: `Brother Ansel, who looked after the magic fire, didn't run away. He gave his book to a kitchen girl, and sent her south with it. He had written in it until the last moment. "They are on the stairs now," says the last line. "There are very many of them, and not one of them has any shoes. I have two."` },
  { id: 'xil_six', group: 'council', of: 'ilse', pri: 1, when: all(quenched, not(you), sits('whisperer', 'ilse')), scene: 'window', title: 'Ilse keeps your death a secret',
    text: `In the spring you fell asleep and didn't wake up again. Only Ilse, your spy, knew that you were dead, and she told nobody. For six days she answered your letters in your handwriting. In those six days you pardoned two men who were waiting to be hanged, and made the bread a penny cheaper. On the seventh day she told everybody.` },
  { id: 'xil_seven', group: 'council', of: 'ilse', pri: 1, when: all(any(is('daggers', 'pyre'), all(is('conquered'), S => prov(S, 'cinderfell').owner !== 'dravane')), sits('whisperer', 'ilse')), scene: 'crypt', title: 'Seven names from Ilse',
    text: `When your enemies had taken the castle, they arrested Ilse, your spy. She had burned all your letters. They wanted the names of your friends, and she gave them seven. All seven were pulled out of bed that night and killed. A week later a clerk found a list of your enemies' own spies in your castle. It had the same seven names on it.` },
  { id: 'xbr_line', group: 'council', of: 'brannoch', pri: 1, when: all(tyrant, sits('marshal', 'brannoch')), scene: 'field', title: 'Sir Brannoch\'s lost soldiers',
    text: `On the last night Sir Brannoch, your marshal, went out to the cold ones with a lantern. He found twenty-seven of his own lost soldiers, and lined them up out of the wind. He thought that you would let them get warm. You fed them to the fire with all the others. In the morning he handed in his sword. He doesn't answer your letters.` },
  { id: 'xbr_rations', group: 'council', of: 'brannoch', pri: 1, when: all(is('famine'), sits('marshal', 'brannoch')), scene: 'snow', title: 'Sir Brannoch\'s last winter',
    text: `When the food ran out, Sir Brannoch, your marshal, stayed with his youngest soldiers. They found him dead when the snow melted. All winter he had given his bread to two boys at a time, and kept a list, to be fair. In the last weeks he was too weak to write, and the boys did it. They had put his name on it, too.` },
  { id: 'xta_supper', group: 'council', of: 'tansy', pri: 1, when: all(is('rising'), sits('whisperer', 'tansy')), scene: 'kitchen', title: 'Tansy brings your last supper',
    text: `Tansy, your spy, comes from Tallow Row, a poor street. She knew a week before that your people were going to throw you out, and she didn't tell you. On the last evening she brought your supper, and stood there while you ate. She asked if you wanted anything else. You said no. She waited a little longer. Then she took the plate.` },
  { id: 'xwe_letters', group: 'council', of: 'wenna', pri: 1, when: all(judged('marshal', 'block'), there('dravane')), scene: 'drake', title: 'The letters that Wenna never got',
    text: `You had Sir Brannoch, your old marshal, beheaded for killing your father. His daughter Wenna was the Queen's hostage. Then a clerk brought her a sack of letters. Her father had written to her three times a month since she was eight, and hardly any had reached her. She reads one every evening. She has got as far as her fourteenth birthday.` },

  // ------------------------------------------------ houses
  { id: 'xru_taster', group: 'houses', of: 'runa', pri: 1, when: all(won, you, has('ulric_dead'), there('varkald')), scene: 'feast', title: 'The Baron\'s widow asks politely',
    text: `You had Baron Ulric beheaded. Every autumn his widow, Runa, sends a man to your kitchen with her best wishes. He asks who tastes your food for poison, what they are paid, and if they have a family. He is very polite, and writes it all down. Nothing has ever happened. But you wait so long before you eat that your supper is always cold.` },
  { id: 'xul_pass', group: 'houses', of: 'varkald', pri: 1, when: all(tyrant, there('varkald'), S => prov(S, 'irontor').owner === 'varkald', not(has('ulric_dead')), not(has('ulric_jailed'))), scene: 'snow', title: 'The Baron leaves without a song',
    text: `When you fed the cold ones to the magic fire, Baron Ulric, your neighbour, shut the gates of Irontor, his castle. In spring you sent an officer there. The gates were open, and nobody was left. They had all gone east over the mountains. The Baron was walking at the back. All his life he had sung on every road. This time he was silent.` },
  { id: 'xos_cut', group: 'people', of: 'osgar', pri: 1, when: all(won, has('osgar_stays')), scene: 'farm', title: 'Osgar\'s thirty-one bridges',
    text: `Osgar, Baron Ulric's son, wanted to build bridges, and you gave him a home. He has built thirty-one. Under every one he has cut a small O. The seventh fell in a flood, at night, and a whole family drowned. Osgar stood in the river for two days, until he had found all of them. Then he built the other twenty-four.` },
  { id: 'xse_inn', group: 'houses', of: 'dravane', pri: 1, when: all(won, S => !!S.houses && !!S.houses.dravane && S.houses.dravane.alive === false, not(close), not(has('seraphine', 'failed'))), scene: 'harbour', title: 'The woman at the inn',
    text: `Queen Seraphine lost her castle and her whole kingdom, and nobody ever found her or her dragon. But in a fishing town in the south a woman of about thirty does the accounts for the inn. Every month the fishermen leave a whole sheep on the cliffs, and in the morning it is gone. Your people asked about it. It brings luck, they were told.` },
  { id: 'xse_count', group: 'houses', of: 'nightjar', pri: 1, when: all(not(is('ash')), has('dragon_used'), there('dravane'), not(has('seraphine', 'failed'))), scene: 'drake', title: 'The Queen reads out a number',
    text: `You once asked Queen Seraphine to burn a town with her dragon, and she did it. The dragon used to let children come up to him. Now he keeps away from towns. At the end of every meeting with her council, the Queen reads out a number: two thousand, eight hundred and seventy-one. That is how many people died. Then everybody goes to dinner.` },

  // ------------------------------------------------ people
  { id: 'xpr_shrine', group: 'people', of: 'prue', pri: 1, when: all(won, has('prue', 'home')), scene: 'shrine', title: 'Prue and the shrine at Harrowdale',
    text: S => `When Prue was fourteen, she wanted to serve your magic fire, and you sent her home. So she looked after the small holy fire at Harrowdale. ` + (toGrey('harrowdale')(S)
  ? `When the mist came, everybody fled across the river. Prue stayed with two old people who couldn't walk. In spring all three were found dead beside the fire. She had burned the benches, and then the door.`
  : `On the last night three hundred people slept around it. Only Prue knew that the wood wouldn't last until sunrise. She told nobody. She burned the benches, and then the door, and it was enough.`) },
  { id: 'xpr_stair', group: 'people', of: 'prue', pri: 1, when: all(tyrant, any(has('prue_praised'), has('prue_books'), has('prue_knows'))), scene: 'hearth', title: 'Prue leaves a white hair',
    text: `Prue tended your magic fire for years. She had thought that it took years from her own life, and was proud of her first white hair. On the last night you burned all the cold ones in that fire. The next morning the fire was so hot that Prue couldn't get near it. She left the white hair on the stairs, and never came back.` },
  { id: 'xbu_apron', group: 'people', of: 'buckle', pri: 1, when: all(tyrant, has('buckle_warm'), not(has('buckle_gone'))), scene: 'kitchen', title: 'They come for Buckle too',
    text: `Buckle came to your kitchen as one of the cold ones. With Cook he had grown warm, and learned to say good morning. On the last night you ordered all the cold ones to be burned, and six soldiers came for him too. Cook stood in the doorway with the bread knife. They lifted her out of the way. Buckle hung up his apron first.` },
  { id: 'xbu_wall', group: 'people', of: 'buckle', pri: 1, when: all(quenched, has('buckle_out')), scene: 'kitchen', title: 'Buckle beside the warm wall',
    text: `Buckle was one of the cold ones, and had found a home in your kitchen. You had him put outside the walls. When the snow melted he was found dead, sitting against the back of the castle. The bread oven is behind that wall, and the stones get warm. A stable boy had seen him there, and told a guard. The guard had been busy.` },
  { id: 'xpa_can', group: 'people', of: 'pask', pri: 1, when: all(tyrant, has('pask_cold'), lampLit), scene: 'window', title: 'Old Pask lights the lamp again',
    text: `Old Pask, who lit the lamp in your north window, froze to death, and then walked with the cold ones. On the last night he came home and went straight up his ladder. He had just lit the lamp when you burned all the cold ones. Nothing was left of him but his oil can. It was still half full.` },
  { id: 'xar_gloves', group: 'people', of: 'archer', pri: 1, when: all(tyrant, did('wrong_way', 'post')), scene: 'wall', title: 'The archer with the burned hands',
    text: `One of your archers had a wife among the cold ones, and had hung her shoes on the wall for her. On the last night she came in at the gate, and she was wearing them. He ran down and took both her hands. At that moment you burned all the cold ones. He didn't let go. He wears gloves now, even in summer.` },
  { id: 'xha_gate', group: 'people', of: 'hal', pri: 1, when: all(tyrant, has('hal')), scene: 'wall', title: 'What Hal saw at the gate',
    text: S => `On the last night a boy called Hal lay down ` + (gateBroken(S) ? `where your north gate had been, so that nobody could put it back. ` : `across your north gate, so that nobody could shut it. `) + `Hundreds of the cold ones came in, and all of them stepped over him. One even stopped, and helped the next one not to tread on him. An hour later you burned them all. Hal has told nobody about this but you.` },
  { id: 'xco_bowls', group: 'people', of: 'cook', pri: 1, when: tyrant, scene: 'kitchen', title: 'Cook\'s sixty bowls of soup',
    text: S => (!gotIn(S) ? `On the last night the cold ones stood quietly outside your gate, until Cook opened it. ` : `On the last night, when the cold ones came in, Cook asked them if they were hungry. `) +
  `She put sixty bowls of soup on the table for them. Then you burned them all. In the morning the bowls were still full. Cook emptied them, hung up her apron, and never cooked for you again. She died years later. Nobody told you for months.` },
];
