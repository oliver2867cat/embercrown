// More pages for the end of a reign: what became of the kingdom itself, what the years of getting ready were for,
// and the people whom a reign could end without a word about. Same shape as SLIDES in epilogue.js. Spoilers throughout.
import { flag, chose, revealed, status, who, lampLit } from './storylib.js';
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
const cure = S => ['warm_house', 'liora_nursed', 'liora_bark', 'doors_taught', 'buckle_warm'].some(k => !!flag(S, k));
const burned = (S, c) => c.ending === 'kindling' && !!flag(S, 'liora_burned');
// is the ruler still alive, years after?
const you = (S, c) => candles(S, c) || tyrant(S, c) || burned(S, c) || (quenched(S, c) && cure(S)) || ['rising', 'bankrupt', 'famine', 'conquered'].indexOf(c.ending) >= 0;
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
const sacked = S => held(S).concat(Object.keys(S.prov || {})).filter(p => prov(S, p).how === 'sack' && WASTE.indexOf(p) < 0)[0] || null;
const spared = S => won1(S).filter(p => prov(S, p).how === 'spare' && p !== 'irontor' && sortOf(p) !== 'land')[0] || null;      // a walled place whose lord kept his chair; at Irontor somebody paid for it
// the town that the dragon was asked to burn is only in the chronicle
const burnt = S => { const l = (S.chronicle || []).map(x => x.text || '').filter(t => /^The dragon was sent to /.test(t)).pop(); return l ? Object.keys(PROVINCES).filter(p => l.indexOf('sent to ' + name(p) + ',') > 0)[0] || null : null; };
const north = S => ['highdelve', 'saltreach', 'heronsquay', 'lastlight', 'harrowdale'].filter(p => toGrey(p)(S));

export const MORE_SLIDES = [
  // ------------------------------------------------ map: what the years of getting ready were for
  { id: 'map_low', group: 'map', of: 'ready', pri: 1, when: all(won, ready(0, 40)), scene: 'village', title: 'Sixty loaves',
    text: `The wall was low behind the dye-works. Everyone had known it since the autumn. That is where the cold came over, at about three. The baker in Dyers' Row hadn't been told, and lit his oven at the usual time, and put out sixty loaves. By noon he had sold twenty-two. He went up the Row, knocking. After the sixth house he stopped knocking.` },
  { id: 'map_mid', group: 'map', of: 'ready', pri: 1, when: all(won, ready(40, 70)), scene: 'window', title: 'By trades',
    text: `The names were read out in the yard at midsummer, by trades. It took from eight in the morning until the noon bell. The watch came first, then the carters. A boy at the front was putting up a finger for each one that he knew. He ran out before the end of the masons. The man reading saw it, and had to stop.` },
  { id: 'map_high', group: 'map', of: 'ready', pri: 1, when: all(won, ready(70, 101)), scene: 'village', title: 'Which door, and who carries',
    text: `They had practised it all winter: which door, whose grandmother, who carries. When the bell went, Tallow Row was out of bed and down in the cellars before it had stopped. Three hundred and six people lived there. In the morning three hundred and one came up the steps, and were counted, and counted again. The other five had been on the wall.` },
  { id: 'map_fell', group: 'map', of: 'ready', pri: 1, when: all(is('ash'), S => !!day(S) && (day(S).result === 'lost' || !!flag(S, 'walls_fell'))), scene: 'snow', title: 'What the wall bought',
    text: `The wall held until the clock struck five. In that time six hundred and twelve people got across the south bridge. A woman who was in the last cart has written down all their names. She left a page at the front for the companies who stayed on the wall. She has asked everybody. There is no one left who knew what they were called.` },
  { id: 'map_wall', group: 'map', of: 'ready', pri: 2, when: all(lost, not(is('ash')), S => !day(S) && prov(S, 'cinderfell').fort >= 2), scene: 'wall', title: 'The north wall',
    text: `The north wall was finished. Two masons were killed by it, father and son, when a hoist gave way, and their names are cut in it at the height of your knee. The ones who came after you had other plans. They put a door through it for the cattle. The stone from the hole went into a sty.` },

  // ------------------------------------------------ towns that were given up, and days before other people's walls (events/sieges.js)
  { id: 'map_beacon', group: 'map', of: 'lastlight', pri: 1, when: all(woke, has('beacon_left')), scene: 'wall', title: 'No two in the same hand',
    text: `When they went back up to Lastlight the beacon was still warm. The wood beside it had been stacked, very neatly, by somebody who had done it before. There was a line in the watch book for every night that the wall had stood empty, no two of them in the same hand. The last one says, "All quiet. They're coming."` },
  { id: 'map_seed', group: 'map', of: 'harrowdale', pri: 1, when: all(good, has('seed_stored')), scene: 'farm', title: 'The names of the fields',
    text: `The seed went home to Harrowdale in the same carts. It was sown by the label, each sack in the field that was written on it. One said "Grandfather's, along the wall", and there was nobody left from that farm to say which wall. They sowed it along all of them. It comes up every year, a little early.` },
  { id: 'ppl_inn', group: 'people', of: 'inn', pri: 1, when: all(good, has('inn_letter')), scene: 'kitchen', title: 'The rota',
    text: (S, c) => (woke(S, c) ? `In the spring they came back to the inn, all thirty, on foot, from the north. The beds were made. Your letter still hung over the bar. Nobody could say where the winter had gone, but the rota was on the wall, and it was quite clear that it had been Hubert's turn to see to the fire.`
      : `The inn was the first house they came to, going home. The door was on the latch. The beds were made. Your letter hung over the bar, in a frame that someone had cut from a shutter. Beside it was the rota. The wood must have run out by midwinter. The rota goes on until spring.`) },
  { id: 'ppl_keys', group: 'people', of: 'keys', pri: 1, when: all(good, has('keys_hung')), scene: 'hall', title: 'Eleven nails',
    text: `The keys hung in your hall until the road was open. Then the people came in, by families, and took them down, each from its own nail, and went home. There are eleven left. The names are known. When the door opens they still move a little, all together. Nobody has ever hung a coat there.` },
  { id: 'ppl_apron', group: 'people', of: 'keys', pri: 1, when: all(good, has('keys_truth')), scene: 'dawn', title: 'Lift and push',
    text: `The woman with the key in her apron was the first up the road, when there was a road. Her door had dropped in the wet, and wouldn't open. She stood in front of it, with her children behind her, and turned the key, and thought for a bit. Then she lifted, and pushed.` },
  { id: 'ppl_goose', group: 'people', of: 'goose', pri: 2, when: all(good, you, has('danced_twice')), scene: 'feast', title: 'To show you that she can',
    text: `Once a year, on the day of the wedding, a goose leg comes for you, from the bride's grandmother. It's wrapped in a page of the town's accounts, so that you can see how they are off for flour. She is well past ninety. There is always a bite out of it. That's to show you that she still can.` },
  // ------------------------------------------------ map: Harrowdale and Lastlight
  { id: 'map_burned', group: 'map', of: 'harrowdale', pri: 1, when: all(won, has('stand', 'burned')), scene: 'burning', title: 'The end barn',
    text: `You had ridden through Harrowdale on the second day, to see that nobody was left behind. There was a man of eighty in the end barn. He had told his daughter that he would go with the neighbours, and the neighbours that he would go with her. They found him in the spring. She wrote to Cinderfell, to say that no one could have known.` },
  { id: 'map_bridge', group: 'map', of: 'harrowdale', pri: 1, when: all(woke, toGrey('harrowdale')), scene: 'field', title: 'The planks',
    text: `The night that Harrowdale went, the reeve got across the river and pulled up the planks of the footbridge behind him. There were thirty of his neighbours on the other side. They woke with all the rest, and walked home. Some of them live three doors down from him. He laid the planks again himself. He crosses every morning, and they say good day.` },
  { id: 'map_doorpost', group: 'map', of: 'harrowdale', pri: 1, when: all(quenched, toGrey('harrowdale')), scene: 'village', title: 'New people at Harrowdale',
    text: `Six of the old families came back to Harrowdale. The rest of the houses went to strangers from the south, in the order that they arrived. One of the girls found pencil marks on a doorpost, with dates, going up as far as her shoulder. The top one was from the last winter. Her father was whitewashing the kitchen. He went round them.` },
  { id: 'map_lemons', group: 'map', of: 'harrowdale', pri: 1, when: all(tyrant, toGrey('harrowdale')), scene: 'farm', title: 'The lemon trees',
    text: `The lemons at Harrowdale are picked by men from the south, who come for the season and sleep in whichever house is nearest. The beds were made up. They have been told that the people moved away. When they dig, to plant, they turn up spoons, and hinges, and bones. The foreman keeps a box for them, and buries it afterwards.` },
  { id: 'map_flag', group: 'map', of: 'harrowdale', pri: 1, when: all(not(tyrant), toHouse('harrowdale')), scene: 'farm', title: 'The sheaf',
    text: S => `The flag over Harrowdale is the ${FLAG[prov(S, 'harrowdale').owner]} one. They changed the weights in the first month, and the names of the streets in the second. Every year, when the barley is in, somebody nails a sheaf to the steward's door, because that used to be your tithe. In the third year he hanged two boys for it. The next year there was a sheaf.` },
  { id: 'map_streets', group: 'map', of: 'harrowdale', pri: 2, when: all(lost, toGrey('harrowdale')), scene: 'field', title: 'Harrowdale people',
    text: `They live in the brickfields now, about two hundred of them, wherever a town would have them. They call themselves Harrowdale people, and marry one another. The children can say the names of all the fields there, in order, going down the river. It is taught to them before their letters. The eldest was born after they left.` },
  { id: 'map_bars', group: 'map', of: 'lastlight', pri: 1, when: all(woke, toGrey('lastlight')), scene: 'village', title: 'The bars',
    text: `At Lastlight the doors had bars on the outside. The families had put them there, when somebody got up on the tenth night and would not lie down. Then they had gone south. That spring both lots came home, in the same week. It has not been spoken of. They took down every bar, and burned them on one fire, with everyone there.` },
  { id: 'map_latch', group: 'map', of: 'lastlight', pri: 1, when: all(quenched, toGrey('lastlight'), not(has('stand', 'lastlight'))), scene: 'wall', title: 'The last page',
    text: `A shepherd has Lastlight now, and grazes the whole of it. In the second summer he found the page that had been left on the gatehouse table, under a stone. It gave the wind, which was north, and the hour. Below that, in another hand, it said that they were all going down now, and that the old woman at the well would not come.` },
  { id: 'map_plan', group: 'map', of: 'lastlight', pri: 1, when: all(tyrant, toGrey('lastlight')), scene: 'waste', title: 'The surveyor\'s plan',
    text: `You sent a surveyor up to Lastlight, to see what could be made of it. The ground was warm, and the grass was up to his waist. Beside the road he found a hundred and twelve places where nothing would grow, each of them about as long as a person. He marked them on the plan. You had him draw it again without them.` },
  { id: 'map_back', group: 'map', of: 'back', pri: 1, when: all(not(is('ash', 'conquered')), S => !!back(S)), scene: 'farm', title: 'Two stones',
    text: S => `Two stones stand by the road into ${name(back(S))}. One has the date on it when it was lost. The other has the date when you took it back, and a hundred and seven names. Every summer a man leaves flowers at the first. He had been away selling a cow, the night it went. He was the only one of his house who was.` },

  // ------------------------------------------------ map: what this ruler took
  { id: 'map_well', group: 'map', of: 'sacked', pri: 1, when: S => !!sacked(S), scene: 'ruin', title: S => `The well at ${name(sacked(S))}`,
    text: S => `The lid on the well at ${name(sacked(S))} has been nailed down. Small children are told that it is dry. When they are twelve their mothers take them there, and tell them what your soldiers did on the second day, and who is down it, by name, and who was {ruler} at the time. Then they are taken home and given their supper.` },
  { id: 'map_great', group: 'map', of: 'size', pri: 1, when: all(won, S => held(S).length >= 8 && won1(S).length > 0), scene: 'council', title: 'A week\'s ride',
    text: S => `It is a week's ride now from Cinderfell to the last of your border stones. In ${name(won1(S)[won1(S).length - 1])} the children write the name of the {ruler} at the top of the page, and the year of the reign. Their grandmothers were taught to write a different name there. They have told the children what it was, and not to say it to the schoolmaster.` },
  { id: 'map_apart', group: 'map', of: 'size', pri: 1, when: all(lost, not(is('ash')), S => held(S).length >= 7 && won1(S).length > 0), scene: 'hall', title: 'The governor',
    text: S => `It had been a great realm, and it came apart in a month. Most of it only took down a flag. At ${name(won1(S)[won1(S).length - 1])} your governor waited for orders. He had held the place for you with sixty men, and had not been gentle. Nobody had thought to write to him. On the tenth day his own sergeant opened the gate to the town.` },
  { id: 'map_three', group: 'map', of: 'size', pri: 1, when: all(good, S => held(S).length === 3 && MINE.every(p => holds(p)(S)) && !stat(S, 'lost') && !stat(S, 'taken')), scene: 'farm', title: 'The border stones',
    text: `You were given three provinces, and you left three, with the border where your grandfather had put it. A man walks round the stones every summer with a bucket of whitewash, from Lastlight down to the river and back by the hill. In ten years he never had to move one of them. He takes his daughter now, to show her where they are.` },
  { id: 'map_drakespire', group: 'map', of: 'drakespire', pri: 1, when: all(not(is('ash', 'conquered')), holds('drakespire')), scene: 'drake', title: 'The ground floor',
    text: `Your governor at Drakespire sleeps on the ground floor. He went up to the top once, in the first week, to make the inventory. It lists a bed, a table, a chair, and a ledge outside the window, with the stone worn into a hollow sixty feet long. It was still warm, he wrote. He asks every spring to be moved.` },
  { id: 'map_quay', group: 'map', of: 'heronsquay', pri: 1, when: holds('heronsquay'), scene: 'harbour', title: 'The second ledger',
    text: `When you took Heron's Quay you got the bank's books with it. In the second ledger your clerks found a column of names, with an age beside each. They were debtors' children. They had been sent to the rope sheds to work it off, and some were fifty. A clerk went and read out that they could go. About half of them asked him where.` },
  { id: 'map_lists', group: 'map', of: 'dawnspire', pri: 1, when: all(won, revealed, holds('dawnspire')), scene: 'shrine', title: 'The vestry at Dawnspire',
    text: (S, c) => `In the vestry at Dawnspire your officers found the lists. They went back two hundred years, parish by parish: everybody who lived alone. There was a tick against most of the names. ` + (tyrant(S, c)
      ? `You sent for them, and read them, and had them put on the shelf behind your desk. You have kept them up to date.`
      : `They are kept on a table there now, with the door open. People come a long way, and stand and turn the pages. Usually they are looking for one name.`) },
  { id: 'map_irontor', group: 'map', of: 'irontor', pri: 1, when: all(won, holds('irontor')), scene: 'burning', title: 'Pay day at Irontor',
    text: `The captain who took Irontor for you runs the pay office there. The foreman of the second forge had two sons on the wall that day. Every Friday the two of them sit across a table, and one counts it out, and the other counts it again. In the fifth year the foreman hit him. The captain got up, and finished paying him.` },
  { id: 'map_spared', group: 'map', of: 'spared', pri: 1, when: S => !!spared(S), scene: 'farm', title: 'Nobody was touched',
    text: S => `At ${name(spared(S))} they had dug the graves beforehand. Your army came in by the front gate, after three months in the mud, and went through the market, and nobody was touched. The lord kept his chair. He had a list by then of who had been glad to see you. He waited until your last company was out of sight. There were enough graves.` },
  { id: 'map_homeward', group: 'map', of: 'north', pri: 1, when: all(woke, S => north(S).length >= 2, not(toGrey('harrowdale')), not(toGrey('lastlight'))), scene: 'snow', title: 'Going home',
    text: S => `All that summer there were people on the north road, on foot, going home to ${names(north(S).slice(0, 2))}. The inns gave them bread as far as the bridge. Past the bridge there weren't any inns. That stretch is marked by small heaps of stones, one to the mile to begin with, and then more. They had been told that it was too far.` },
  { id: 'map_post', group: 'map', of: 'north', pri: 2, when: all(lost, not(is('ash')), S => north(S).length >= 3), scene: 'waste', title: 'The north post',
    text: S => `There is no post to ${names(north(S).slice(0, 2))} any more. The postmaster still takes the letters. He has filled two rooms. He doesn't open them, but he knows the hands by now, and he knows which of them have stopped. One woman brings hers every Friday. He has told her. She says that it isn't his business, and pays him the penny.` },
  { id: 'map_street', group: 'map', of: 'dragon', pri: 1, when: all(has('dragon_used'), S => burnt(S) !== 'drownedfens'), scene: 'drake', title: 'No houses on it',
    text: S => (burnt(S) ? name(burnt(S)) : `The town that the dragon burned for you`) + ` has been built again, all but one street. The council there voted to leave it as a road, with no houses on it. The cobbles have run together and set, and horses won't go over them. It is a wide street, near the market. They had come out there to look at him.` },
  { id: 'map_grace', group: 'map', of: 'dragon', pri: 1, when: S => !!flag(S, 'dragon_burned') && holds(flag(S, 'dragon_burned'))(S) && !flag(S, 'burned_ploughed'), scene: 'drake', title: S => `Grace at ${name(flag(S, 'dragon_burned'))}`,
    text: S => `They don't say grace at ${name(flag(S, 'dragon_burned'))}. They sit down, and eat fast, and get up. A new Keeper took it for a want of religion, and preached against it. The next day an old man led him into the road at supper time, and had him say it, from beginning to end. Then he showed him how far the fire had got by then.` },
  { id: 'har_blackmere', group: 'price', of: 'blackmere', pri: 1, when: all(won, did('harcourt_how')), scene: 'farm', title: 'Blackmere',
    text: `There are twenty-two houses at Blackmere, and each of them had chosen. They pay on the day, and in full. They don't go in to one another. There is a woman in the end house with two grown sons. She had three. She was the one who said the name. The other two live with her still, and don't speak.` },

  // ------------------------------------------------ the man who helped
  { id: 'har_block', group: 'council', of: 'harcourt', pri: 1, when: has('harcourt_end', 'block'), scene: 'feast', title: 'Dinner at Blackmere',
    text: `Lord Harcourt was beheaded in the yard. It took two strokes, and you were at the front. Within the year some of the lords who had stood behind you had found one another out, by letter. They dined at Blackmere, at his table. He had been right about most of it, they said. He had only been too early.` },
  { id: 'har_wall', group: 'council', of: 'harcourt', pri: 1, when: all(won, has('harcourt_end', 'wall')), scene: 'wall', title: 'In its place',
    text: `Lord Harcourt held the ground in front of the north gate, with a spear, and nobody on either side of him. No one can say that he didn't. His name is cut on the wall with the rest, under H. A woman comes from Blackmere every spring with a chisel and takes it out. When she has finished, the mason puts it back.` },
  { id: 'har_south', group: 'council', of: 'harcourt', pri: 1, when: has('harcourt_end', 'south'), scene: 'harbour', title: 'By the water',
    text: (S, c) => (tyrant(S, c)
      ? `You sent for Lord Harcourt in the second winter. He came at once, and didn't mention the gate. He has the chair on your right. When there is trouble anywhere, he goes, and in a week or two there isn't. You used to ask him how it was done. It is years since you asked.`
      : `Lord Harcourt calls himself Protector of the South, and has a house by the water. The roads there are safe, and the taxes come in early. He gives a good dinner to anyone from the March. He asks who will have the chair next, and how old they are, and whether they are the kind who want to know how a thing was done.`) },
  { id: 'har_quietly', group: 'council', of: 'harcourt', pri: 1, when: all(is('rising', 'daggers', 'pyre'), S => ['welcome', 'trusted', 'watched'].indexOf(flag(S, 'harcourt')) >= 0, not(has('harcourt_end'))), scene: 'hall', title: 'Lord Harcourt\'s month',
    text: `The town was quiet again within the month. By then Lord Harcourt had moved into the east rooms, and was seeing anyone who came. A new clerk asked him how he had got Tallow Row back to work, when nobody else had been able to. "Quietly," he said. The clerk came from Tallow Row. He went home that night to see who was there.` },
  { id: 'lor_hanged', group: 'people', of: 'lorimer', pri: 1, when: has('lorimer', 'hanged'), scene: 'wall', title: 'Captain Lorimer',
    text: S => (flag(S, 'harcourt_end')
      ? `Captain Lorimer was hanged from the gate that she had kept for twenty years, on the word of a letter. The letter was false. The man who held the ladder had served under her for sixteen of those years, and had believed it. He asked to see it. He said that it was her writing. He still says so.`
      : `Captain Lorimer is in the gate book as a traitor, hanged. The twenty years before that are in it as well, every night of them, in her own square hand, and always the same three words. "Shut. All in." New boys are given it to read, to see how it should be done. They always ask who she was.`) },
  { id: 'lor_kept', group: 'people', of: 'lorimer', pri: 1, when: all(won, has('lorimer', 'kept')), scene: 'wall', title: 'Ten past three',
    text: `Captain Lorimer barred the north gate at ten past three on the last night. There were people still on the road, running, and she could see who. She did it herself. For twenty years the gate book had said, "Shut. All in." In the morning she wrote, "Shut. Seventeen out." She took up the key, and nobody would have it from her.` },

  // ------------------------------------------------ council: the ones who sat with you
  { id: 'xos_ledger', group: 'council', of: 'osric', pri: 1, when: all(lost, not(is('ash', 'famine')), sits('chancellor', 'osric')), scene: 'council', title: 'Carried forward',
    text: `Three men were sent up for Osric's keys. He asked them to wait. He wrote the date under the last line, and ruled it off, and carried the balance over to a clean page. They stood there while the ink dried. One of them could read, and saw that it came out. They took him down by the back stairs, where the clerks wouldn't see.` },
  { id: 'xil_six', group: 'council', of: 'ilse', pri: 1, when: all(quenched, not(you), sits('whisperer', 'ilse')), scene: 'window', title: 'Six days',
    text: `You died on a Tuesday, in the spring, asleep. Ilse told nobody. For six days she carried up your letters and brought them down again, answered, in your hand. In those six days you pardoned two men who were waiting to be hanged, and took a penny off the bread. On the seventh she sat down on the stairs, and let them ring the bell.` },
  { id: 'xil_seven', group: 'council', of: 'ilse', pri: 1, when: all(any(is('daggers', 'pyre'), all(is('conquered'), S => prov(S, 'cinderfell').owner !== 'dravane')), sits('whisperer', 'ilse')), scene: 'crypt', title: 'The list of your friends',
    text: `Ilse burned the letters, ten years of them, and was still at it when they came for her. They wanted the names of your friends. She gave them seven. All seven were taken out of their beds that night, and were not seen again. It was spring before anybody thought to go through the accounts. Every one of the seven had been working for them.` },
  { id: 'xbr_line', group: 'council', of: 'brannoch', pri: 1, when: all(tyrant, sits('marshal', 'brannoch')), scene: 'field', title: 'Two files',
    text: `Sir Brannoch had gone out among them with a lantern, looking for his own. He found twenty-seven men who had gone missing on the wall, and got them into two files by the guardroom, out of the wind. He thought they were going to be fed. In the morning he put his sword on the rack, and signed for it. He doesn't answer your letters.` },
  { id: 'xbr_rations', group: 'council', of: 'brannoch', pri: 1, when: all(is('famine'), sits('marshal', 'brannoch')), scene: 'snow', title: 'Two at a time',
    text: `They found Sir Brannoch in the guardroom, in the second week of the thaw. He had signed for his rations all winter, and given them to the recruits, two boys at a time, in turn. He had kept a list, to be fair. The last three weeks of it are in a boy's writing. The old man's name comes round there with the others.` },
  { id: 'xta_supper', group: 'council', of: 'tansy', pri: 1, when: all(is('rising'), sits('whisperer', 'tansy')), scene: 'kitchen', title: 'Anything else',
    text: `Tansy had known for a week: the day, the street, and whose basket. She was born in Tallow Row. On the last evening she brought up your supper as usual, and stood there while you ate it. She asked if you wanted anything else. You said no. She waited until you had looked up, and then she took the tray.` },
  { id: 'xwe_letters', group: 'council', of: 'wenna', pri: 1, when: all(judged('marshal', 'block'), there('dravane')), scene: 'drake', title: 'Three a month',
    text: `Wenna was at Drakespire when they told her about her father. The same day a clerk brought up a sack. He had written to her three times a month since she was eight, and the letters had been kept, in case they were wanted. There was no more use for them now. She reads one every evening. By the winter she was fourteen in them.` },

  // ------------------------------------------------ houses
  { id: 'xru_taster', group: 'houses', of: 'runa', pri: 1, when: all(won, you, has('ulric_dead'), there('varkald')), scene: 'feast', title: 'Runa Varkald asks after you',
    text: `Every autumn Runa Varkald sends a man to Cinderfell, with her compliments. He goes to the kitchens, by the front way, and asks who tastes your food at present, and what they are paid, and whether they have family. He writes it down. He is always civil. Nothing has ever happened. You have your supper alone now, and it is usually cold.` },
  { id: 'xul_pass', group: 'houses', of: 'varkald', pri: 1, when: all(tyrant, there('varkald'), S => prov(S, 'irontor').owner === 'varkald', not(has('ulric_dead')), not(has('ulric_jailed'))), scene: 'snow', title: 'Over the pass',
    text: `They had shut the gates at Irontor by the next evening. In the spring you sent an officer up with terms, and they were open. They had all gone over the pass to the east, with the animals, and the old people in carts. Baron Ulric was walking at the back. A carter who met them says that nobody was singing.` },
  { id: 'xos_cut', group: 'people', of: 'osgar', pri: 1, when: all(won, has('osgar_stays')), scene: 'farm', title: 'A small O',
    text: `There are thirty-one bridges in the March with a small O cut under the middle arch, where you have to be in a boat to see it. The seventh fell, in a flood, at night, with a family on it. Osgar Varkald stood in the river up to his chest for two days, until they had found all of them. The rest he built afterwards.` },
  { id: 'xse_inn', group: 'houses', of: 'dravane', pri: 1, when: all(won, S => !!S.houses && !!S.houses.dravane && S.houses.dravane.alive === false, not(close), not(has('seraphine', 'failed'))), scene: 'harbour', title: 'Past the last house',
    text: `Queen Seraphine was never found. In a fishing town in the south there is a woman of about thirty who does the accounts for the inn. There is something on the cliffs, past the last house. The boats leave a sheep out for it every month. Men came from Cinderfell, and asked. They were told that it was for luck.` },
  { id: 'xse_count', group: 'houses', of: 'nightjar', pri: 1, when: all(not(is('ash')), has('dragon_used'), there('dravane'), not(has('seraphine', 'failed'))), scene: 'drake', title: 'Any other business',
    text: `The dragon used to come down in the market at Drakespire, and let the children come up to him. Now he keeps away from towns. At the end of every council, when they ask if there is any other business, Queen Seraphine reads out a number. It is two thousand, eight hundred and seventy-one. Then she lets them go to dinner.` },

  // ------------------------------------------------ people
  { id: 'xpr_shrine', group: 'people', of: 'prue', pri: 1, when: all(won, has('prue', 'home')), scene: 'shrine', title: 'The shrine at Harrowdale',
    text: S => `Prue was sent home, and kept the fire in the small shrine at Harrowdale. ` + (toGrey('harrowdale')(S)
      ? `When the town went, the others were across the river before anybody counted. She had stayed, because there were two old people there who couldn't be moved. They found the three of them in the spring. She had burned the benches, and then the door.`
      : `On the last night three hundred people lay down on the floor round it, and she sat up. She had counted the wood. It would last until six, and she told nobody. The sun came up at ten to eight. By then she had burned the benches, and the door.`) },
  { id: 'xpr_stair', group: 'people', of: 'prue', pri: 1, when: all(tyrant, any(has('prue_praised'), has('prue_books'), has('prue_knows'))), scene: 'hearth', title: 'What it had been given',
    text: `Prue went down to the Hearth the next morning. She couldn't get past the stairs, for the heat. She asked what it had been given. For years she had got up in the dark to sit with it, and thought that it was taking hers. She left something on the stair, folded in paper, and went. It was one white hair.` },
  { id: 'xbu_apron', group: 'people', of: 'buckle', pri: 1, when: all(tyrant, has('buckle_warm'), not(has('buckle_gone'))), scene: 'kitchen', title: 'All of them',
    text: `You had said all of them. Late on the last night a sergeant came to the kitchen for Buckle, who had been there for years, and could say good morning. Cook stood in the doorway with the bread knife. There were six of them, and they had known her since they were boys. They moved her to one side. He hung up his apron first.` },
  { id: 'xbu_wall', group: 'people', of: 'buckle', pri: 1, when: all(quenched, has('buckle_out')), scene: 'kitchen', title: 'Where the wall is warm',
    text: `When the snow went they found the one whom you had put outside, the one from the kitchen. He was sitting against the back wall, where the flue of the bread oven runs up behind the stones. They are warm there on baking days. A stable boy had seen him go round, that night. He had told a guard, and the guard had been busy.` },
  { id: 'xpa_can', group: 'people', of: 'pask', pri: 1, when: all(tyrant, has('pask_cold'), lampLit), scene: 'window', title: 'Burning clear',
    text: `Old Pask was up his ladder when it started. He had been one of them since the autumn, and he had come home with the can in his hand, and gone straight to the lamp. A groom was holding the ladder. Pask had just got it to burn clear, he says. Afterwards there was the can, half full. It was too hot to pick up.` },
  { id: 'xar_gloves', group: 'people', of: 'archer', pri: 1, when: all(tyrant, did('wrong_way', 'post')), scene: 'wall', title: 'The best shot in the March',
    text: `The archer was on the wall that night, where you had put him. He saw his wife come in at the gate, wearing the shoes that he had hung out for her. He left his bow and went down. He had hold of both her hands, and was telling her who he was. He is the one at the gate who wears gloves all summer.` },
  { id: 'xha_gate', group: 'people', of: 'hal', pri: 1, when: all(tyrant, has('hal')), scene: 'wall', title: 'Hal has the gate',
    text: `Hal has the north gate still. He was a boy on the last night, and he lay down across it, so that nobody could shut it. They stepped over him, hundreds of them. One stopped, and held out a hand to the one behind, so that Hal shouldn't be trodden on. That was an hour before you did it. He has told nobody but you.` },
  { id: 'xco_bowls', group: 'people', of: 'cook', pri: 1, when: tyrant, scene: 'kitchen', title: 'Sixty bowls',
    text: S => (day(S) && day(S).result === 'won' && !flag(S, 'walls_fell') ? `It was Cook who opened the gate to them, because they were standing there so quietly. ` : `Cook had gone out to see if any of them would eat. `) +
      `She had put sixty bowls on the long table. In the morning they were all still full. She emptied them one at a time, and hung up her apron, and said that she wouldn't cook for you again. When she died, it was some months before anyone told you.` },
];
