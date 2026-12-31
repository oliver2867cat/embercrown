// What is seen and said when a province changes hands: one scene for every place on the map. SPOILERS in tone, none in fact.
//
//   PLACES[p].taken     the hour it opens its gates to you               58 words at most
//            .spare .occupy .sack   what follows from the answer          40
//            .cleared   instead of `taken`, when it is won from the Grey  50
//            .lostGrey  it was yours, and the mist came down on it        58
//            .lostFoe   it was yours, and an enemy has it                 58
//            .home      it was lost, and is yours again                   45
//
// Each is a string or (S, x) => string, x = { p, from, h, how }. In lostFoe the new owner is x.h (or x.foe, or x.to).
// placeLine(S, kind, x) does all of it: picks the text, and fills in {p} and {foe}. The other tokens are left for fmt().
// Ruins have no spare, sack or cleared. Cinderfell is not here: with it the reign ends.
import { PROVINCES, SEAT_OF } from './provinces.js';
import { HOUSE, ownerName } from './houses.js';

const flag = (S, k) => (S && S.flags && S.flags[k]) || 0;
const last = S => (flag(S, 'act') || 1) >= 3;                       // they have turned round
const way = S => (last(S) ? 'south' : 'north');
const held = (h, theirs, other) => (S, x) => { const t = x && x.from === h ? theirs : other; return typeof t === 'function' ? t(S, x) : t; };
const back = (grey, foe) => (S, x) => (x && x.from === 'grey' ? grey : foe);
const foeOf = x => (x && (x.foe || x.to || x.h)) || null;
// who had it on the night that the mist came down
const fellFrom = (S, p) => { const l = ((S && S.grey && S.grey.falls) || []).filter(f => f.p === p); return l.length ? l[l.length - 1].from : null; };

// ---------------------------------------------------------------------------------------- the sort of place it is
//   quay: ships and markets      hold: walls, mines and mountains      land: fields and forest
export const SORT = {
  lastlight: 'hold', harrowdale: 'land', tollgate: 'hold', irontor: 'hold', highdelve: 'hold', rustmoor: 'hold', saltreach: 'quay', heronsquay: 'quay', goldstrand: 'quay',
  crownmarch: 'land', goldmead: 'land', redwater: 'land', solmere: 'hold', drakespire: 'hold', lanternford: 'quay', candlemarch: 'land', pilgrimsway: 'land', dawnspire: 'hold',
  whitestrand: 'quay', thornwood: 'land', stagholt: 'land', elderglade: 'land', drownedfens: 'quay', eskhold: 'hold', palefen: 'land', cinderfell: 'hold',
};
export const sortOf = p => SORT[p] || 'land';
// Won back from the Grey there is nobody to spare and nobody to rob. These stand in for the three answers.
const EMPTY = {
  spare: {
    land: `You have it cried on the roads that whoever held a house in {p} may hold it again. That evening three families walk in. They go from door to door with a torch, and all sleep in one.`,
    quay: `You give the old families of {p} their keys back. One man comes before dark, with the deeds to half the waterfront in an oilskin bag. He stands by the water with it and calls out names.`,
    hold: `What's left of the old council of {p} is sent for. It's two men and a widow. You give them back the hall, and the say over it. They ask who there is to have a say over.`,
  },
  occupy: {
    land: `You put a company into {p}, and have every chimney lit. From the road it might be any town at supper time. The men were told to sleep two to a room. They've chosen to sleep ten.`,
    quay: `Your soldiers break the ice from the landing, and set a watch. At midnight the sentry rings the hour, because there's a bell. Dogs answer him, miles off, and all along the waterfront men lean out and cheer them.`,
    hold: `The guard goes in by torchlight, and chalks a cross on each door when it has been seen to. By midnight they've done every street. The captain asks if he can report to you out of doors.`,
  },
  sack: {
    land: `There's no one to stop them. They load ploughs, clocks, linen. One soldier finds a doll, and is told that it's worth nothing, and puts it inside his shirt. By dark they've had the roof beams.`,
    quay: `The army helps itself. On the road out you meet people who've walked for a week to get back to {p}. They stand aside for the carts. They can see what is on them.`,
    hold: `They strip {p} to the stone: the lead, the bells, the hinges. The cold has made it easy. One soldier finds his own mother's name on a door, and goes in. The others work round that house.`,
  },
};
// The town did it by itself, and sent for its old masters afterwards.
const RISEN = {
  land: `{p} has turned you out, and given itself to {foe}. They did it at market, with flails, in an hour. Your garrison was marched off in its shirts, all but two. One was a sergeant who'd been fond of the whip. The other was a boy who tried to stop what was done to him.`,
  quay: `It began on the waterfront at {p}, over the price of a net. By dark your flag was in the water, and your men after it. The place has been given to {foe}. The harbour-master got away in a barrel. The people holding the others under, he says, had worked for him for years.`,
  hold: `The alarm bell rang at {p} in the night, and your captain turned his men out into the square, as he'd been trained to. It was the town that had rung it. They were on the roofs. By morning they had sent to {foe} for a garrison they liked better. The square slopes to a drain.`,
};

// The same thing has happened to the same place before, in the same way. S.towns (js/engine/towns.js) keeps the count.
const AGAIN = {
  taken: {
    land: `You know the way this time: the same mill, the same ford. An old man is sitting by the road into {p} with a bundle on his knees. It's your flag. They've kept it for you, he says. They didn't know if you'd be wanting it back. There's a bit of damp in it.`,
    quay: `"It's them again," somebody calls, up on the harbour wall at {p}, and no one rings the bell. The shops stay open. A woman who sells eels looks up, and looks at you, and goes back to her knife. "Eels are the same price," she says. "They were the same price for the others."`,
    hold: `Your men know where the stairs are by now, and which of them are loose. No one gets lost in {p}. Over the guardroom door there's a row of scratches, one for every change of flag. A man has got up on a stool with a nail. He waits until you've gone by.`,
  },
  cleared: `You've walked down this street behind them before. Somebody had swept it since. The broom is standing against a wall at the end of {p}, upright, with ice up to the binding. Your men go from door to door, and this time they knock.`,
  spare: `They bring you the paper that you signed the last time. The great people of {p} have kept it flat, between two boards. There's room under your name for your name.`,
  occupy: `The company goes back into the same barracks in {p}. There's a loaf on the table, and a note, from the men who've just left. "Mind the third step." They'd found one like it from you.`,
  sack: `There's less to carry than there was. The doors in {p} have been left open, so that they needn't be broken. People sit outside, on the one chair they've kept, and tell your men where the rest went.`,
  lostGrey: `It has gone quiet in {p} again. Those who had moved back there hadn't unpacked, most of them say. They came down the road in good order, with the same bundles as the last time, and they knew which barn to go to. There's one bundle by the door that no one has come for.`,
  lostFoe: `{foe} took {p} again. It went faster than the last time. The gate was new, and the same carpenter had hung it. Your garrison was let go, all but the officers. People came out to their doors to see the flag go up, they tell you. No one cheered. They've seen it done.`,
  home: back(`You've come home to {p} before. The doors still have your chalk marks on them, from that time. The people behind you don't run, now. They wait at the corner, all together, until somebody has gone in and lit something.`,
    `They come out to cheer you, and it's the same band as before. Then it's quiet, rather soon. A man has your flag rolled up under his arm. He asks if he should hang it out today, or give it a week.`),
};

const RUIN = { solmere: 1, eskhold: 1, palefen: 1 };         // nobody lives there who could remember
function before(S, kind, x) {
  const T = (S && S.towns) || {}, n = k => (T[k] && T[k][x.p]) || 0, L = (T.last && T.last[x.p]) || {};
  if (RUIN[x.p] || (kind === 'lostFoe' && x.how === 'revolt')) return false;
  if (kind === 'lostGrey' || kind === 'lostFoe') return n('gone') > 1 && L.was === (kind === 'lostGrey' ? 'grey' : 'foe');
  if (kind === 'home') return n('gone') > 1 && L.was === L.by;
  if (kind === 'cleared') return n('won') > 0 && L.from === 'grey';
  if (kind === 'taken') return n('won') > 0 && x.from !== 'grey' && L.from !== 'grey' && L.how !== 'sack';
  return n('won') > 1 && x.from !== 'grey' && !!L.same;                 // spare, occupy, sack: by now the town is taken, and this is the second time
}
// ---------------------------------------------------------------------------------------- the places, from the north down
export const PLACES = {
  eskhold: {
    taken: `There's a silver fir over the gate of Eskarne, and the gate is open. The streets still have their names up. You ride down Bell Street and Salt Street, past a baker's with the trays set out, and hear only your own horses. In the square there are graves, hundreds, in straight rows. They have been kept.`,
    occupy: `Your men won't sleep in the houses. They pitch their tents in the square, close together, with fires all round. Toward morning the sentries report that the doors along one side are shut. They were open when it got dark.`,
    lostGrey: `The garrison has come home from Eskarne without being sent for. They make no excuses. On the last night, they say, the people who used to live there came back. They came up the streets in the fog and went in at their own doors. "They knew the houses, {grace}," says the captain. "We were in their way."`,
    lostFoe: `Eskarne has been lost to {foe}. A hundred of your men are dead in an empty town, for the use of its walls. The three who got away crept back the next night with spades, to bury the rest. It had been done. There was a new row in the square, as straight as the others.`,
    home: `Your badge is under the silver fir. People have been coming up the old road, in ones and twos, with grey in their hair. They were young when they left Eskarne. They find the street, and then the house, and stand there with the key.`,
  },
  palefen: {
    taken: `No gate, no wall, no town. The Pale Fen is sixty miles of white reeds standing in ice, and one causeway of laid logs. Your scouts went ahead to find whoever you've taken it from. They come back and say that there's a hut. There's a table in it, and the ashes in the grate are warm.`,
    occupy: `You leave a post on the causeway. That night they hear the reeds move, all together, far out, as if a crowd were going through. There's no wind. They build up their fire, and think again, and put it out.`,
    lostGrey: `The post on the Pale Fen lit a fire every night, so that you'd know. On Tuesday there wasn't one. The relief went up and found the hut standing, and the beds made. The ice outside had been trodden flat for half a mile across. The tracks went through the hut as well.`,
    lostFoe: `The Pale Fen has been taken by {foe}. No one lives there. Your post was told to give up the causeway, and wouldn't, and held it for a day and a half. The sergeant's wife has come to ask you what is up there. You tell her that you can see the road from it.`,
    home: `Your post is back on the causeway. They've built it farther along, because of what was under the old one. The carters at the edge of the fen can see its fire at night. They answer it with a lantern, twice up and once across.`,
  },
  lastlight: {
    taken: `The beacon is out. You could see that from the road. The enemy has gone, over the south wall, on ropes. Your own watch is in the yard, thinner, where it has been kept to cut wood. The sergeant has the watch book. He has hidden it all this time, and he's written up every night.`,
    spare: `The two who showed the enemy the postern still live in the village. Everyone knows which two. You say that there'll be no trials. The sergeant puts them on the wall that night, between men whose brothers died there.`,
    occupy: `You send the old watch home to rest, and put in men who have never seen the fog. By midnight they've doubled the guard. One asks the sergeant which way he should be facing. The sergeant doesn't answer him.`,
    sack: `Your soldiers were told that the village fed the enemy. It did. It wasn't asked. They burn it with the doors wedged. The watch is ordered to stay in the fort. From the wall they can see which houses.`,
    cleared: `The gate was barred from the inside, and you have to break it. In the beacon basket there's a fire laid, dry, with the flint beside it. Two hundred cups hang on their hooks in the guardroom. In the village the frost is on the insides of the windows.`,
    lostGrey: S => (S.flags && S.flags.stand === 'cinderfell'      // they had all been brought home already
      ? `There was nobody at Lastlight to see it. A shepherd on the next hill did. The walls went white, he says, and then the road was full of them, all going ${way(S)}. One stopped, and tried the door. The old sergeant has asked to have his key back for a minute. He only wants to hold it.`
      : `The sergeant has walked in from Lastlight with the watch book, and thirty men. The beacon burned white, he says, and gave no heat, and went out. Then they came through the village, hundreds of them, going ${way(S)}. The arrows made no difference. He has written it all up. He needs you to sign for it.`),
    lostFoe: `There's no light on the north hill. {marshal} sees it first, and sends for you, and you stand on the wall together until you're sure. In the morning a boy comes down. Lastlight has fallen to {foe}. They came at it from the south. In three hundred years no one had built that side any higher.`,
    home: `The beacon is lit. You can see it from your bedroom, if you stand on the chest. The sergeant has sent the watch book down. For the night it was lost he has left a line empty. He asks what you'd like put.`,
  },
  highdelve: {
    taken: held('stonekin',
      `There's no gate. There's a door, a yard thick, and it's been standing ajar since you got here. The Stonekin are sitting along both walls of their hall, by candlelight, hundreds of them, with their axes on the floor. "You'll want the lower door as well," says Elder Dagny. She tells you where it is.`,
      `There's no gate. There's a door, a yard thick, and it's been standing ajar since you got here. The miners are sitting along both walls of the hall, by candlelight, hundreds of them, with their hammers on the floor. "You'll want the lower door as well," says the oldest. "The last ones did."`),
    spare: `The elders keep their hall. They ask for your terms in stone, not paper, and set a boy to cut them. At the end of each line he stops, and asks you whether that's what you meant.`,
    occupy: `Your men don't like the low roofs, and keep together. The miners step round them, and say nothing about which tunnels are bad. Before midnight one comes down. "We'd have told you," says the elder. "You had only to ask."`,
    sack: `They won't say where the silver is. They sit in their rows, and are asked, and don't say. It takes until morning to go down one side of the hall. Then your men start on the other.`,
    cleared: `The great door is shut. When your engineers have it open the cold comes out along the floor, like water. There's no one behind it. Candles stand down both sides of the hall, burned to different heights. Inside the door, low down, there are marks. They're from hammers.`,
    lostGrey: `A miner has come to tell you. It took her six days, and she won't be hurried. "They came in at the top. We shut the doors between. Each one went white. We'd twelve doors." She puts up both hands to show you the twelfth. "My brother shut that," she says. "From the other side."`,
    lostFoe: `The elders have written, on slate. Highdelve is held by soldiers of {foe}, down to the second level. Your men are accounted for. They're in the third gallery, side by side, with their arms straight. The elders have been told to send you no more iron. They thought you should know that they were told.`,
    home: back(`Some of them had gone down, instead of out. Seventy people have come up from under the lowest level, holding on to each other's belts, with their eyes shut against the day. They've relit the hall. They won't say yet how many went down.`,
      `Your name was over the guest room. They'd struck it out, and now they have filled the line in with lead. The elder shows you. Then eighty loads of iron go down the mountain. They'd told the others it had run out.`),
  },
  saltreach: {
    taken: `The town smells of smoke and herring, and it's empty. They're all out on the salt pans, on wet sand, with the sea behind them. They'd reckoned that you wouldn't bring horses on to it. The salt-master has come up alone to speak to you. The tide has turned. He'd be glad if you were quick.`,
    spare: `They come in with the water at their knees. The salt-master keeps his house and his pans. He tells you what the town makes in a season. It should be twice that, your clerk says later.`,
    occupy: `You put one guard on the salt and another on the boats. By dark every boat has a neat hole in it, below the waterline. The fishermen are sorry. They hadn't known who'd be coming when they did it.`,
    sack: `The soldiers wait on the shore. They don't go out on the sand. There's no need. The tide comes in at its usual time. By dark there are two hundred houses to search, with the fires still in.`,
    cleared: `The salt pans have frozen, and salt water isn't supposed to. The rakes stand upright in the ice. In the smoke houses the herring hang in rows, thousands, as good as new. Your men have been on half rations for a week. None of them will touch one.`,
    lostGrey: `Boats have been coming in all morning, with people standing up, because there isn't room to sit. The sea went flat, they say, and smoked. Then the walkers came along in the edge of it. It froze to their legs, and they broke it and came on. There were two more boats. Everyone in this one says so.`,
    lostFoe: `There's no salt at market this week, and by Thursday you know why. Saltreach has been taken by {foe}. They came over the pans in the night, at low water, and lanterns had been set out to show them the way. Your harbour guard was found in the brine tubs, with the lids on.`,
    home: back(`They've had to break the pans with hammers. Then the sun was out for three days, and this morning there was a crust on the first of them, grey, as thin as a fingernail. The salt-master's widow brings it to you in a dish.`,
      `The salt-master sends a dish of grey salt and a barrel of herring to your table. It's what Saltreach gives whoever holds it. He has lost count of how many he's sent. This is the first time, he says, that he has stayed to eat.`),
  },
  irontor: {
    taken: held('varkald',
      S => `The hammers have stopped. You'd heard them for ten miles, and now your own men are talking in murmurs. Smoke lies in the streets, knee deep. The forge-men are lined up on the great stair in their aprons. ` +
        (flag(S, 'ulric_dead') ? `At the top Runa Varkald is sitting in her husband's chair. She won't be coming down.` : flag(S, 'ulric_jailed') ? `At the top is the Baron's chair, with his hat on it.` : `At the top Baron Ulric is sitting in his chair. He won't be coming down.`),
      `The hammers have stopped. You'd heard them for ten miles, and now your own men are talking in murmurs. Smoke lies in the streets, knee deep. The forge-men are lined up on the great stair in their aprons. At the top there's a big chair, bolted to the floor. No one will tell you whose it is.`),
    spare: `The forge-masters keep their keys. One of them drinks your health, and the rest watch how he does it. Before midnight the hammers have started again. {marshal} lies awake, trying to tell from the sound what they're making.`,
    occupy: `Your guards stand in the shafts with lanterns. The miners go down past them, and up past them, and say nothing. By morning a guard is found at the foot of the long ladder. A dozen people saw him slip.`,
    sack: `The forge-masters say that there's no silver. Their eldest sons are taken to the head of the main shaft. After the second one, the masters remember where it is. The furnaces are let go cold with the iron in them.`,
    cleared: `The furnaces went out full. The iron has set in them and split them. Hammers are frozen to the anvils, a whole row, as if a bell had gone for dinner. The boar over the gate has ice in its mouth. Under your feet the mine is filling up.`,
    lostGrey: `The pump boy got out by the air shaft. There were people going through the streets who weren't anyone, he says. The furnaces went black, one after another, as they passed, with the smiths still standing there. He went back for his father, who was at the pump. The boy couldn't get his hands off it.`,
    lostFoe: `A mule train has come down from Irontor without its drivers. The officers of your garrison are tied across the saddles, in order of rank. Each has a tag on his collar, in good new iron, with his name, and under it the stamp of {foe}. There's no letter. The last mule has nothing on it.`,
    home: back(`They carry the first coals up to Irontor in a pan, and the whole road turns out to see. By nightfall there's one hammer going. An old smith leans on the wall outside with his eyes shut. "Too cold," he says. "Hit it again."`,
      `It's ragged, and then one of the hammers finds the beat, and the rest come in, and windows buzz all down the hill. The forge-men have made you a present. It's a chain. {marshal} asks them, carefully, what it's for. It's for a well.`),
  },
  harrowdale: {
    taken: `These are your own people. They're standing along Harrow bridge with their hands where you can see them, as they've been taught to. There are new locks on the barns, and the keys went off with the soldiers. A woman has brought you a loaf. It's mostly bran. She keeps telling you that she's sorry about it.`,
    spare: `The reeve who kept the enemy's accounts can stay in his house. He had children to feed. So had the man he informed on. The next morning he meets the widow half way over Harrow bridge. It's a narrow bridge.`,
    occupy: `There are guards on every barn, and this time they're yours. A farmer counts them. It's two more than the last lot had. He's told how much of his barley he may keep. He had come to ask about seed.`,
    sack: `They load the seed barley first. A man stands in the road holding up his tax receipts, twenty years of them, with your father's seal on, and yours. In the evening the receipts come down the river.`,
    cleared: `The barley has seeded itself, and come up in the cart tracks. Every door on the valley road is open. The almshouse carts are in a row by the bridge. In the mill there's a cup on the sill, with ice in it, and a spoon in the ice.`,
    lostGrey: `An almshouse carter tells you. The fires went out house by house, from the top of the valley. Then they were on the road, hundreds, and walked through the ford, and it froze behind them. He put children on the cart until it was full. He tells you how many it holds. He tells you twice.`,
    lostFoe: `The barley carts haven't come. At noon one does. The reeve is in it, under a sheet, with a letter pinned to him. Harrowdale has been taken by {foe}, and the bread with it. That night from the west wall you can see their fires, all down the valley. They're burning your fences.`,
    home: `A cart from Harrowdale comes in before breakfast. People get out of its way, and then they walk along behind it, more and more of them, as far as the granary. It's barley. There isn't much. This was the carter's brother's cart.`,
  },
  tollgate: {
    taken: `The bar of the great gate is up. No one here can remember seeing it up. The toll clerks have lined up with the cash boxes at their feet, lids open, to show that they took nothing. Behind them is the rest of the town. They're waiting to be told what it costs to live here now.`,
    spare: `The gate captain keeps his house, with the window over the road. He pays his men in front of you, out of his own purse. By bedtime he has asked your clerk, twice, how often you'll come by.`,
    occupy: `Your men have hung up the old captain's shield for something to throw knives at. All evening the carters wait at the bar to be searched. They hold their arms out from their sides before anyone has told them to.`,
    sack: `There's one road out, and the gate is across it. The soldiers start at both ends of the street and work toward the middle. By morning the toll bar is the last straight timber. They hang the captain from it.`,
    cleared: `It takes six men to lift the bar, because of the ice in the hinge. On the far side the carts are still in their queue, a quarter of a mile, with the harness lying in front. In the toll house the ledger stops half way through a sum.`,
    lostGrey: `"I put the bar down," says the toll clerk. "It's what it's for." They walked up to it, and the ones behind went on walking, until it broke. The braziers went out on both sides of the road. He'd put out his hand for the money. He shows you. Three of the fingers are black.`,
    lostFoe: `Merchants have been turned back on the east road, and their goods kept. Tollgate has been taken by {foe}. Seven of your men came in over the hill in the night, out of thirty. The captain had been selling the watchword, they say. They know what he got for it. It wouldn't have bought a horse.`,
    home: `The bar goes up, and the carts come through: grain, wool, more grain. Then there's a family on foot, who want to know which of you to pay. Each garrison has cut its name in the gatepost. Yours is there twice.`,
  },
  rustmoor: {
    taken: `Everything in Rustmoor is red: the water, the sheep, the doorsteps, the palms of the hands that they hold up to you. It's a poor place, and it has been taken before. They've put what they own out in the road, in heaps, to save you the trouble. Beside each heap a family is standing.`,
    spare: `You tell them to take their things indoors. The squire keeps his hall, and his pits. He waits until you've gone in to supper. Then he has a man flogged for having bowed to you first.`,
    occupy: `There's a captain in the squire's house now, and the pits are to work a double shift. It was the same before, says the foreman. Where are the dead to be sent? He has three from this week.`,
    sack: `The heaps are in the road already. It saves time. Toward dark it rains, and the street runs red, as it always has. The women come out with lanterns to see if it's only the water.`,
    cleared: `The pit wheel has stopped, with a bucket half way up. The stream that turned it has frozen red, all down the hill. There are sheep in the top field, on their feet, close together, facing the wall. Your men go up to fetch them, and come back without.`,
    lostGrey: `"You'd see them on the moor," says the shepherd. "Ten, some nights. We kept the dogs in. Then it was all of them, in a line, as wide as the valley, and not a sound. My wife had the fire built up to the lintel. It went down like a candle in a jar." She isn't with him.`,
    lostFoe: `The foreman of the pits has walked over the hills to tell you that they dig for {foe} now. They were told at the shaft head, between shifts. Your captain had given up Rustmoor for a horse, and a safe road out. The foreman passed the horse on his way here. It was still saddled.`,
    home: `They've put their things out in the road again. You tell them that they can take them in. One old woman will leave hers for now, she says, until she sees how long you stay. Below the pit wheel the stream has gone red.`,
  },
  heronsquay: {
    taken: held('merrow',
      `Every counting house is ringing the hour, because no one has told them not to. Sixty ships lie at anchor with their sails down. Heron's Quay smells of tar and pepper and money. Lady Ysolde is waiting on the steps of the bank with one key. "I've had it valued," she says. "I assumed that you would ask."`,
      `Every counting house is ringing the hour, because no one has told them not to. Sixty ships lie at anchor with their sails down. Heron's Quay smells of tar and pepper and money. The clerks of the bank are on the steps, in order of rank, with a key each. They're on their third set of bows.`),
    spare: `The great families keep their houses. They give you a dinner with six kinds of fish. Before the last course every cabin on the southbound ships has been taken. By morning the money is leaving, in other people's luggage.`,
    occupy: `There are soldiers in the vaults. The clerks work, each with a spearman behind his chair. Not one sum is wrong. On the night tide a ship goes out, unlit, low in the water. No one saw her name.`,
    sack: `The captains share out the streets. The pepper warehouses burn, and two miles off eyes are running. The clerks of the bank are walked off the long pier, chained to their ledgers. All night the tide brings the pages back.`,
    cleared: `Sixty ships at anchor, with ice to the rails. In the bank the pens are laid out, and the ink has burst its pots. The vault is open, and it's all there. A sergeant picks up a gold piece. When he puts it down it has skin on it.`,
    lostGrey: `Everyone who got out of Heron's Quay got out by water. The bells rang until the ropes froze. By then, says the captain, you could see them coming down every street to the quay. They walked off the end of it. They went on walking off the end. You could cross on them now.`,
    lostFoe: `Heron's Quay has opened its gates to {foe}. There was no siege. There was a meeting. The families had asked what each side would charge. Your governor was at the table, and spoke for an hour, and spoke well. Then they thanked him, and had him put in the harbour, in his chain.`,
    home: back(`The first ship in is a coaster, with onions. There isn't a buyer in the place. The whole quay comes down to see a sail. In the end they buy the onions, all of them, one each, and carry them home by the stalks.`,
      `They ring every bell in Heron's Quay, and the ships have all their flags out. It's the same families, and the same dinner, and the same toast. Your badge is on the plates. With your thumb you can feel the other ones underneath.`),
  },
  goldstrand: {
    taken: `There's a ship on every slip in Goldstrand, and every one is burning. They lit them when they saw your colours on the strand road. The shipwrights are standing in the smoke with their tools on the ground in front of them. It was two years' work. The master builder gave the order. He can't stop crying.`,
    spare: `The master builder keeps his yard, and swears to you on his adze. By sunset your flag is over the harbour, well sewn. They had it ready. In the sail loft there's a chest with one for everybody.`,
    occupy: `You want ships. The shipwrights are marched to the yard under guard, and they work well. That night an old sailor goes along the first keel with a light. Every peg is half an inch short.`,
    sack: `The town is pitch and dry timber, and the soldiers have only to decide which end. The ropewalk goes up along its whole half mile. People run for the sea. There's pitch in the harbour too, and that's alight.`,
    cleared: `There's a ship on every slip, ribs and keel, white all over. The sand has frozen in the shape of the last tide. A man had been caulking. His mallet is there, and the pitch in his pot has set. There's a hand print in it, pressed flat.`,
    lostGrey: `"There wasn't a tide," says the pilot from Goldstrand. He keeps coming back to that. It went out, and didn't come in. Then there were people walking on the strand, close together, in fog up to their chests, and the ropewalk went cold from one end to the other. He got away in a hull with no mast.`,
    lostFoe: `Goldstrand has built six ships this year, and you paid for them. Your coast watch has just seen all six go by, under the colours of {foe}. The yards were taken with the men at work. They didn't down tools, the report says. They asked who'd be signing for the timber.`,
    home: back(`The tide is back. So are two dozen families. They're living in the hulls, because the houses aren't sound. In the evenings smoke comes out of six ships that have never been to sea. Through the planks you can hear children being put to bed.`,
      `They launch a ship for you, with all Goldstrand in its good clothes. You knock out the last chock, and she goes down into the water, and rolls, and floats. The master builder lets his breath go. He never knows, he says, until then.`),
  },
  crownmarch: {
    taken: `They've turned the horses loose. You see that before you see the town: a thousand of them, with nothing on their heads, going over the downs like weather. The grooms are at the paddock rails, with the gates wide open behind them. You're welcome to Crownmarch, the horse-master says. The horses weren't his to give.`,
    spare: `The horse-master keeps the stud. By dark some of the herd has come home by itself. He brings you a grey mare, on a silk rope. The good ones, {marshal} tells you, will still be on the hill.`,
    occupy: `Every horse that can be caught is branded again, and the boys who raised them must hold their heads. One of your men is kicked, and dies of it. They shoot the horse, and flog the boy.`,
    sack: `You can't drive a mare in foal, and you can't leave her for the enemy. It's done in the long paddock, by archers, from the rails. The town burns fast. The grooms are in the stables, keeping the horses calm.`,
    cleared: `There isn't a horse in Crownmarch. The stable doors were kicked out from inside. The saddles have gone as hard as wood. Out on the downs you come to a ring of bones, all lying with their heads outward. The ones in the middle are small.`,
    lostGrey: `The horses knew. They broke down the stables two nights before, and went, and anyone with sense went after them. The horse-master's daughter has ridden in without a saddle. The grass went white in a line, she says, and the line came on at a walk. "You could have got away from it. They were asleep."`,
    lostFoe: `A horse has come in from Crownmarch with an arrow in its neck, and no rider. Your last letter is still in the saddlebag, with the seal on. By evening there are others. The downs belong to {foe}. Your men had tried to ride for it. The road is straight there, and there isn't a tree.`,
    home: back(`There's one horse in Crownmarch, a brown mare, half starved. She was there when your men rode in, and she won't be caught. People have come back because of her. They've mended the fence all the way round. They leave the gate open.`,
      `They drive the whole herd past you, with the good ones in it. It takes an hour, and you can feel it in your teeth. The horse-master counts. When the last of them has gone by he tells you that it's all there.`),
  },
  goldmead: {
    taken: `Goldmead has no walls. It never needed any. Whoever wanted it wanted it alive. The millers are waiting at the crossroads with the tally sticks for every field in the vale. The air smells of bread. They've fed five armies here. They ask how many you are, and if the men will be sleeping in the barns.`,
    spare: `The great farmers keep their land, and their tenants. One of the tenants had walked ahead of your army, telling people that you'd be different. He goes home, up the lane. The landlord is standing at his gate.`,
    occupy: `There's a clerk in every barn. By dark they've found grain under floors, behind false walls, and in two coffins. No one here has gone hungry in three generations. They stand in the lanes and watch the carts go out.`,
    sack: `They've never been sacked before, and don't know what to do. They offer the soldiers supper. It's still on the tables in the morning, laid for ten, for twelve, for fifteen. The mills have burned all night.`,
    cleared: `The wheat is standing in the fields, white, and where your horse brushes it, it snaps. It's like that for miles. A long table has been set under the trees, with ribbons on the chairs. You try to pick up a loaf, and the whole table lifts with it.`,
    lostGrey: `There are more people on the road out of Goldmead than live in Cinderfell. The miller reached you first. It was the quiet he noticed. The wheel had stopped. He went to see, and the race was solid ice, and they were walking across it. His wife's mother was with them. He'd carried her coffin, in the spring.`,
    lostFoe: `{chancellor} brings you the news as a sum. Goldmead fed one in three of the people you rule. Since Sunday it has been feeding the men of {foe}. The barns were full. Your captain had orders to burn them. He's here to say that he couldn't do it. He has brought you his sword.`,
    home: back(`They've had to open the ground with iron bars. An old man walks behind with the seed. Then the rooks come down after him, and squabble, and all along the headland people stop work. They hadn't seen a bird there since it happened.`,
      `The millers are at the crossroads with their tally sticks. They've kept yours up all this time. They have had the ovens lit since three, and you can smell it from the hill. No one has asked how many you are.`),
  },
  redwater: {
    taken: `The ferry is on your side of the river, and the ferryman is holding it for you. He took the enemy over last night, going out. On the far bank are brick houses and kilns, and red clay on everything. The burgesses are on the landing in their chains. They have a list of people to arrest.`,
    spare: `The burgesses keep their chains. You put their list in your sleeve, and don't say whether you've read it. By supper each of the seven has found you alone, to ask if there's a second one, and whose.`,
    occupy: `Your captain reads the list. It's thirty names, and most are owed money by the men who wrote it. He arrests them anyway. He has to begin somewhere. That night there are candles behind all the shutters. People are writing.`,
    sack: `The soldiers have heard that the town plate was hidden in the big kiln. The burgesses are sent in to fetch it. The kiln had been fired the day before. There wasn't any plate. The ferry works all night, loaded.`,
    cleared: `The river has stopped. It's red ice from bank to bank, with the ferry in the middle of it. The kilns are full of bricks that were never fired. When your men lay a hand on one it goes back to being mud. There's an empty cradle on the ferry.`,
    lostGrey: `The ferryman made fourteen crossings. By the last one he couldn't feel which hand was on the rope. They'd come down to the water by then, and they didn't stop at it. He could see their heads for some way out. Then he couldn't. Then the river went hard, and they came up our side.`,
    lostFoe: `The ferry has come across with no one on it, and a paper nailed to the rail. Redwater belongs to {foe}. All seven burgesses have signed, and they've put the time, a quarter past ten. Your garrison fought until noon. In all that while no one from the town had gone to tell them.`,
    home: back(`The river is running. The ferryman wanted you to see. It's loud, and it's the right colour. Some days there isn't anyone. He takes the ferry over in any case, and waits on the far side for as long as is fair, and comes back.`,
      `The burgesses are on the landing in their chains, and they have a list for you. You drop it in the river. The whole town stands and watches it go down past the kilns until it sinks. That night there's smoke from every one.`),
  },
  solmere: {
    taken: `No one defends Solmere. The emperors lived here, and ruled everything there was. Now there are goats in the law courts, and a few hundred families in the bottoms of things: a bath, a stair, half a theatre. They've come out to see who it is. "If it's about the pit," says an old man, "it's down there."`,
    occupy: `Whichever street you take, the pit is at the end of it. It has no smell, and nothing moves in it. The goats won't graze within a bowshot. A sentry asks to be posted somewhere else, and can't say why.`,
    lostGrey: `The goatherds have come out of Solmere, with the goats. They'd lived beside that pit all their lives, they tell you, and it had never done them any harm. Then the grey ones came through the streets, thousands of them, and every one went round it. By morning they had worn a path.`,
    lostFoe: `Solmere has been taken by {foe}. It's a heap of stones with a hole in the middle, and you've lost sixty men there. They'd been put in the old law courts, where the walls were best. There was one door. "I chose it," says {marshal}. "I'd have chosen it again."`,
    home: `Your flag goes up in Solmere, on a column that has nothing else to do. The families come out again from under the stairs. An emperor signed the last law here, a hundred years ago. The old man still has the pen.`,
  },
  drakespire: {
    taken: held('dravane',
      S => (flag(S, 'seraphine') === 'failed'
        ? `Black walls, and a stair wide enough for a dragon. You ride up it between seven hundred of the Queen's guard, on their knees. The steward has every key but one. That's the Queen's room, he says, and he'd take it as a kindness. On the tower the straw is old, and the stone is cold.`
        : `Black walls, and a stair wide enough for a dragon. You ride up it between seven hundred of the Queen's guard, on their knees. She has gone, and he has gone with her. On top of the tower the stone is still warm. All over the town people are out on their roofs. They're watching the sky.`),
      `Black walls, and a stair wide enough for a dragon. You ride up it between the people of the town, who got down on their knees without being told. They've had other masters since the Queen, and know how it's done. On top of the tower there's straw, gone grey. No one has liked to clear it away.`),
    spare: `The old families keep their halls. They kneel to you in the order that they knelt to the emperors. At supper there's a place laid for you, and one beside it, for the Queen. The servants fill both glasses.`,
    occupy: `You sleep in the royal bed. There's a double guard on the roof, with buckets. Twice in the night every dog in the town lies down. You wait, with your eyes open. It's only the wind.`,
    sack: `The guard gave up the gate on a promise of their lives. They're sent down the great stair one at a time. It takes all day. The steps have to be sanded. Then the town is given to the army.`,
    cleared: S => (fellFrom(S, 'drakespire') === 'dravane' && flag(S, 'seraphine') !== 'failed'
      ? `There's a ring of burned stone in the great court, thirty yards across. He'd gone round and round it, breathing fire on the ground, to keep it off them. Inside the ring there are cups, and shawls, and a wooden horse. There's no one in it.`
      : `The black flags are as stiff as boards. The great court is full of furniture: tables, beds, doors, the pews out of the chapel, heaped higher than a house, and black on one side. They had burned what they had. The fire went out with plenty left.`),
    lostGrey: `The captain has come from Drakespire to tell you himself. It's the strongest castle in the world, he says. They came up the great stair. They didn't knock, or shout. They stood against the gate, and more came, and the iron got so cold that it cracked. He'd had two thousand men.`,
    lostFoe: (S, x) => (foeOf(x) === 'dravane' && flag(S, 'seraphine') !== 'failed'
      ? `The watch at Drakespire saw him come out of the sun at noon, low, with the Queen on his back. By the time the bell stopped there was no guard on the tower. The kitchen people opened the gates to her. She has sent you your captain's sword. It has melted into the sheath.`
      : `Drakespire has fallen to {foe}. The captain held the black gate for five days, and wrote to you each morning to ask for help. The letters have all come at once, on the same mule. You read them in order. In the last of them he asks you to take no notice of the others.`),
    home: back(`They light the great braziers on Drakespire stair, one at a time, from the bottom, and the black walls come up out of the night. You can see it for fifteen miles. People come in for a month after that. They'd been steering by it.`,
      `You go up the great stair on foot, with the town cheering, more or less together. At the top the steward gives you the key, off a string round his neck. He'd told the others that it was lost. They beat him for it.`),
  },
  lanternford: {
    taken: held('lanternford',
      `They voted on it. It was six hundred and two to six hundred, and the count is nailed up on the bridge, so you can see how near it was. The whole city is in the fish market, under its lamps. Speaker Tarn has taken off her chain. "Next item," she says, and can't go on.`,
      `They voted on it. It was six hundred and two to six hundred, and the count is nailed up on the bridge, so you can see how near it was. The whole city is in the fish market, under its lamps. Whoever holds them, they've always gone on voting. They're waiting to be told if that's to stop.`),
    spare: `The council keeps its chamber. You may give an order to Lanternford, and Lanternford will debate it. They sit until midnight on the first one, with shouting. Your captain asks if he should go in. At one he asks again.`,
    occupy: `The council chamber has been locked. At dusk the people come to the fish market, as they always have, and stand in their usual places, and don't speak. Your captain tells them to go home. Every hand goes up.`,
    sack: `There are twenty councillors, and twenty lamps on the bridge. The lamps are iron, and they hold. The soldiers have the guild halls open by dark. A man comes with a ladder to light the lamps. It's the law.`,
    cleared: `Every lamp in Lanternford is out. In the council chamber there's a motion on the table. "That we stay." It was carried, and the hands are listed by name, three pages of them. The door had been bolted on the inside. It's open now.`,
    lostGrey: `The minutes have reached you by boat. They're short. That the lamps on the north bank went out at six. That some thousands are crossing the ford, and don't answer, and the river is freezing. That those with children go now, by the south gate. Carried. That the rest stay, to give them time. Carried.`,
    lostFoe: `Lanternford has been taken by {foe}, and you have it in writing. With soldiers in the chamber they moved to adjourn. It was carried, and they moved it again. They did it all night, until the man in the chair was hit in the mouth. After that the minutes are in different writing.`,
    home: back(`One lamp was lit on the bridge when your men crossed it. A woman had come back by herself to see to it. Now there are sixty. The council has met, all five of it, to pass a motion that they were still here.`,
      `You cross the bridge at dusk, while they're lighting the lamps. A girl on a ladder asks you to hold the end. It's the longest bridge in the country. By the far side there's a crowd behind you, holding the ladder of whoever's in front.`),
  },
  candlemarch: {
    taken: `Candlemarch makes the candles for every shrine in the south. You can smell it before you see it, honey and hot fat. The sisters are standing at the vats in long rows. Your soldiers walk in among them, and not one turns her head. At the far end the prioress is praying, aloud, for you to be forgiven.`,
    spare: `The prioress keeps her house. There's a service for peace that night, with your officers at the front. She reads out the names of those you killed. It takes an hour. Then she reads out the names of your officers.`,
    occupy: `Soldiers sleep in the dipping sheds. One of them pays for a candle, and asks the girl to say a prayer for his brother. She asks the name. She'll remember it, she tells him. It won't do him any good.`,
    sack: `The wax runs down the gutters alight, and sets where the street is level. In the morning there are people in it, up to the knee. The hives were tipped over. The bees go up and down, trying the doors.`,
    cleared: `The candles are on the racks, ten thousand of them, each split from top to bottom. Behind the house the hives stand in lines. Your sergeant kneels, and puts his ear to the first. He goes along the whole row like that. He comes back and says that it's clear.`,
    lostGrey: `"We lit everything," says the sister from Candlemarch. "Every candle in the house. You could have seen it from the hills." They'd been taught that it would hold. It went out from the door inward, a row at a time. She was standing at the back. There was time, she says, to count the rows.`,
    lostFoe: `The wagon from Candlemarch has come in on its usual day, with your candles. Under them is a box, and in the box is your captain's ring, with the finger. Men of {foe} were let into the town during evening prayers, by the garden door. The prioress held the light for them.`,
    home: back(`There's a hive at Candlemarch with a sound in it. A boy found it, against the south wall. He has visitors now, grown men, who've walked for miles to put an ear to it. They go away and make a start on the roofs.`,
      `The sisters have a new prioress. She's young, and has burns all up her arms, and she lets you dip a candle. It comes out like a parsnip. When you leave you can see, through the door, that it's the one they've lit.`),
  },
  thornwood: {
    taken: `You're in the middle of it before you see it. There are houses up among the branches, and the ladders have been drawn up. Then one comes down. Then others, all through the wood, and not a word. The foresters stand at the foot of them, bows unstrung. You'd thought there were fifty. There are six hundred.`,
    spare: `The wardens keep their wood, and their ladders. You're given a hut on the ground. All night you can hear them talking overhead, from tree to tree. When your guard coughs, they stop. They start again farther off.`,
    occupy: `Your captain orders everyone to live on the ground, where he can count them. By dark three hundred families are standing under the trees with their bedding. Your men have taken the houses. They pull the ladders up after them.`,
    sack: `They saw through the big trees, with the houses still in them. An oak takes the next one down with it. It goes on after dark. All through the wood you can hear the saws, and then the saws stopping.`,
    cleared: `The trees have burst. The cold got into the heart of them, and they've split from the crown to the root and stand open like cupboards. You can see into the houses. The tables are laid. All the ladders are down. Whoever lived here had time for that.`,
    lostGrey: `The Thornwood people stayed in the trees and let them go by underneath. It was a good plan. But there were three days of them, and the cold came up. The woman telling you had tied her children to the branch, so that they shouldn't fall when they slept. She stops. Her fingers go on making the knot.`,
    lostFoe: `The forest road is shut. There are trees down across it, and your foresters' badges are nailed to the first one in a row, twenty-six of them. Thornwood has been taken by {foe}. {marshal} sends two scouts round by the stream. By evening there are twenty-eight.`,
    home: back(`The wardens have been through the wood, nicking the bark. Where it's green underneath they tie on a red thread. From the road you can see hundreds, all through the dead timber. They're putting the houses back. They start with those trees.`,
      `Every ladder in Thornwood is down, and not one was pulled up last night. You're asked to choose a tree. You're no good at ladders. The children sit along the branches to watch, and out of politeness they don't make a sound.`),
  },
  dawnspire: {
    taken: held('sarn',
      S => `The bells stop when you come through the gate, all at once. The streets are full of people on their knees. They won't move for the horses. You go up to the great shrine on foot. ` +
        (flag(S, 'malachar_held') || flag(S, 'malachar') === 'stays' ? `An old Keeper` : `The Luminary`) + ` gives you a hand up the last of the steps. "You must be so tired," he says.`,
      `The bells stop when you come through the gate, all at once. The streets are full of people on their knees. They won't move for the horses. You go up to the great shrine on foot. An old Keeper gives you a hand up the last of the steps. "They're praying for the ones before you," she says.`),
    spare: `The Keepers keep their keys. That night they give thanks that you've been brought here to be changed, and ten thousand people say amen. When you come out, your guards have their helmets off. One of them is humming it.`,
    occupy: `You put soldiers on the doors of the great shrine. People come and kneel in the street, more each hour. By midnight you can't see the end of them. What should he do, your captain asks, if they get up?`,
    sack: `No one may be touched inside the great shrine, and so they're all in it. Your soldiers stand outside until noon. Then an officer goes in. Afterwards the gold leaf is scraped off, as high as men can reach.`,
    cleared: `You can hear it from the hill, one bell. It's the wind. In the great shrine the ice is waist deep, with thousands of candles standing in it. The place where their fire was is black, and has a skin on it. The benches had all been pulled up close.`,
    lostGrey: `They rang every bell in Dawnspire, and sang. You could hear it for miles, the Keeper says, and people came in from the fields to be near it. They had the great fire up as high as the roof. "It didn't keep them off," she says. Then she says it again, and you see that it's a question.`,
    lostFoe: `Dawnspire has been lost to {foe}. Your governor had three hundred men, in a city of twenty thousand. On the holy day an old woman took hold of a soldier's sleeve, and wouldn't let go. A boy took the other sleeve. They hadn't a weapon among them. It was over by noon.`,
    home: back(`There are three hundred people in all Dawnspire. They eat together, in the great shrine, at one long table, with a stove at each end. They've got a bell down to mend it. A child can stand up inside. No one has preached yet.`,
      `A child has been told to give you a candle at the gate. She holds it out, and sneezes, and it goes out. The whole street sees. Then a man laughs, and it goes away up the hill in front of you, street after street.`),
  },
  stagholt: {
    taken: held('hollin',
      `The doors of Stagholt are two halves of one oak, and they're open. The Green Company has gone off among the trees, and left its bows in a heap. Thane Rowan is alone in his hall. He has put out a second chair. He waits until you've sat down. "Well," says the Thane. "What did you come for?"`,
      `The doors of Stagholt are the two halves of one oak, and they're open. The forest people are sitting on their benches, under the antlers, as they would for a guest. They were here before the last ones, an old woman says, and the ones before that. She asks if you'll be wanting the big chair.`),
    spare: `The hall stays as it was, and so do the people in it. They bring you apples and venison. You're not thanked. An old man asks how long your soldiers will be standing on the roots.`,
    occupy: `Your captain has fires lit down the middle of the hall. The forest people get up, all together, and go outside. They don't hold with fire. At midnight they're still there, in the rain, with their backs to the door.`,
    sack: `It's all wood. They told you so, when they were asking for terms. The hall burns from the roof down. The soldiers stand between the houses, in the gaps, where people have to come out.`,
    cleared: `The hall is whole. The oak doors are open, and the frost on the benches is as thick as fur. The deer had come in. There are two or three hundred of them, lying close, with their legs under them. Your men go in on tiptoe. They needn't.`,
    lostGrey: `"We've always let them by," says the woman from Stagholt. "You stand at the side of the path, and you don't touch them." But there had never been so many. They filled the path, and then the wood on either side of it, and then the hall. "There wasn't any side left to stand at," she says.`,
    lostFoe: `Stagholt has been taken by {foe}. Your garrison shut the oak doors, and held the hall for two days, and wondered why the arrows were coming down and not across. One man was let go, to bring you word. He keeps trying to tell you how tall the trees are.`,
    home: back(`There weren't enough of them to hang the oak doors, so they've put up a hide. Sixty people live behind it. All down the ride there are seedlings coming up, in the wrong places, and an old man has set a stick beside each.`,
      `There's a young oak in front of the hall, over your garrison. The people of Stagholt planted it at night. They told the others that it was for shade. An old man has the names. He says them in the order they're lying.`),
  },
  pilgrimsway: {
    taken: `Every house in Pilgrimsway is an inn, and every inn is full. The pilgrims can't get out, and more keep coming, because no one has told the road that there's a war. The innkeepers are in their doorways, holding their keys. All down the street are sick people on litters, asking your soldiers if this is the place.`,
    spare: `The innkeepers keep the town. You send the pilgrims on with an escort. The guild sells them bread at three times the price, and says that it's your tax. They'll be telling people so from here to the sea.`,
    occupy: `There's a guard on each inn. The litters are held at the south gate, until it can be settled that they aren't spies. By dark the clerk has questioned thirty. There are five more that he needn't ask.`,
    sack: `The soldiers don't sort the pilgrims from the town. The sick are in the street, in rows, where they were put down. At the shrine end, seeing what's coming, they sing. It takes most of an hour to stop.`,
    cleared: `There are crutches all along the road into Pilgrimsway, hundreds, thrown down. The beds are made up in the inns. In the biggest there's a guest book, with two hundred names on its last page. Under "leaving" it says "tonight", in the same hand, two hundred times.`,
    lostGrey: `The pilgrims went out to meet them. The innkeeper can't get over it. There was a crowd on the road in the fog, bareheaded, and they took it for a procession. They went up to it with bread, singing. He heard it stop. He was in his cellar. He tells everyone that he was in his cellar.`,
    lostFoe: `A pilgrim has come through with a mark on her wrist. They're all stamped now, at a penny each, with the badge of {foe}. She saw your governor. He could have left. He'd stood in the road, to keep it open for the sick. They've gone on using it. No one has moved him.`,
    home: back(`The first pilgrims have come, two sisters and a donkey. They'd set out before anyone could tell them. The one inn that's open won't take their money. The whole street turned out to watch them eat. That was eight people.`,
      `Seventeen of the inns have a new sign, with you on it. At the gate a blind man feels your face with his hands, to see who it is this time. "It's that one again," he shouts, over his shoulder, and all the doors open.`),
  },
  whitestrand: {
    taken: `White sand, white houses, white boats in a line. They lime everything in Whitestrand, twice a year. The women are in the chapel with the door barred. The men are in front of it, sixty of them, with oyster knives, and the knives are shaking. They'd like to surrender, the priest says. They don't know how it's done.`,
    spare: `That night the whole town limes its doors, by lantern light, for a new start. One house is left out. The man there had said, before you came, that you might be merciful, and they should let you in.`,
    occupy: `By evening there are finger marks all down the street. The women come out with buckets, and paint over each one once the soldier has moved on. No one speaks. When the captain leans on a wall, they wait.`,
    sack: `There isn't much: sixty boats, some oysters, a silver cup. The soldiers are angry at having come so far for it. Afterwards the sea goes in and out over the strand. It takes three tides before the sand is white.`,
    cleared: `Whitestrand was always white, and at first you don't see it. Then you notice that the shirts on the lines are as stiff as planks, and that the sea isn't making any noise. The boats had been pushed down to the edge, with the oars in. They're all still there.`,
    lostGrey: `She'd gone down early, for oysters. There were people all along the edge of the sea, hundreds, up to the waist in it, with their backs to her. They might have been waiting for it to move. She ran up and rang the chapel bell. There was frost on the rope. No one came out.`,
    lostFoe: `Whitestrand has been painted. Your coast watch saw it at sunrise: every door and every boat in the colours of {foe}. The people were given until dark to do it. You had twelve men there, and a cook. The priest writes that they are in the sand, above the tide line, and that he's put stones.`,
    home: back(`There's a boat out, off Whitestrand. A man rode two days to tell you. An old man and his grandson took her out, and the boy held up an oyster at every house. In three of them there was someone to see it.`,
      `They've limed the town for you, and it isn't dry. At the chapel you put out a hand, and leave the print of it on the wall, and there's a silence. Then the priest asks if you'd kindly do the other one.`),
  },
  drownedfens: {
    taken: held('fens',
      `There isn't a town to take. There are three hundred houseboats, and by the time your men are across the mud they've moved. Toward evening one comes back. Cutter Maud is on the roof, with her feet over the side. "You've got the jetty," she says. "It's all that stays put. What'll you do about us?"`,
      `There isn't a town to take. There are three hundred houseboats, and by the time your men are across the mud they've moved. Toward evening one comes back. An old woman is standing in the stern with a pole. "They hung my son off that jetty," she says, "the last ones. What is it you do?"`),
    spare: `The boats go back to the reeds. Their captains swear to rob only your enemies, and ask you for a list. That night a grain barge is stripped to the ribs. It was yours. You'd left it off the list.`,
    occupy: `You have the boats chained together, hull to hull, so that they can be counted. At night the tide lifts three hundred houses at once, and lets them down, and every chain in the fen cries out.`,
    sack: `They go into the reeds, as always, and the reeds are dry. Your men light them with the wind behind. Then they wait where the channel comes out. The boats come out of the smoke one at a time.`,
    cleared: `The channels are frozen, and the houseboats are stuck in them at all angles. You can walk from one to the next. The poles have been laid straight on every roof. By each door there's a hook with nothing on it. They took their lanterns, then.`,
    lostGrey: `"You can't freeze the Fens," says the reaver. "It's been tried." His teeth are knocking so hard that you can barely follow him. They'd poled out to the deep water, and put out the lights. Then they could hear the ice. It was coming across the mere toward them, creaking, with all that weight on it.`,
    lostFoe: `A boat came up the river in the night with no one at the pole. The Drowned Fens have been bought, or beaten, by {foe}. Your harbour captain is in the bottom of the boat, with an eel spear through him. His pay is in his pocket, to the penny. They don't steal from the dead.`,
    home: back(`The ice went out overnight, with a noise like doors. There are twelve boats in the channel. An old woman leans across and puts a live eel into your hands. It's what they give people when there has been a birth. There's been one.`,
      `They've come out of the reeds to see you go by, every boat they've got, banging on the hulls. The whole camp is drunk that night, on something brown. In the morning {marshal} has everything counted, twice. Nothing has gone.`),
  },
  elderglade: {
    taken: `Every family in Elderglade has a tree, and its dead are under it. That's where they have gone. They're standing in the wood, each beside their own, with a hand on the bark. The houses have been left open for you. A small boy tells you what's in the larders. He thinks you're coming to live there.`,
    spare: `The elders keep the glade, and its law, which is that no one cuts a living tree. Your engineers had been counting on that oak. The eldest stands in front of it. She's over eighty, and has a stick.`,
    occupy: `Your men drive a line of stakes, to show how far the cutting will come. By dark the stakes have been moved back fifty yards. There's a woman beside the last of them. She says which tree is hers.`,
    sack: `The elders are asked where the silver is. No one in Elderglade has ever put anything in the ground, they say, except their dead. The soldiers have brought spades. It takes them most of the night to believe it.`,
    cleared: `There are no birds. You hadn't known how much of a wood was birds. The leaves came down all at once, green, and they're lying under the ice. At the foot of each old tree the ice is higher. You leave the wagons at the edge, and go round.`,
    lostGrey: `A boy of twelve has brought eighty people out of Elderglade. His gran had told him the way. She'd said that she was only going to stand with his grandad first. All the old ones had. "They each went to their tree," he says. "I could see them from the hill. Then it got to the hill."`,
    lostFoe: `There are log wagons nose to tail on the forest road, with the mark of {foe} on the cut ends. They took Elderglade in a morning. It never had a wall. One of the trunks has names in the bark, your man says. He walked beside it for a mile, and hadn't got to the end.`,
    home: back(`The boy has brought you to see a tree. It's black, and it has lost its top. Low down there's one green shoot. "That's my gran's," he says. He gives it all the water in his bottle. Then he asks if you have any.`,
      `There are stumps as far as you can see. In front of each is a family with a sapling, in a pot, or a bucket, or a helmet. It has to be done before a witness. You hold trees upright until your arms shake.`),
  },
};

// ---------------------------------------------------------------------------------------- how the engine asks
for (const p of Object.keys(PLACES)) {
  const L = PLACES[p];
  // nobody is left to spare or to rob where the Grey has been
  for (const k of ['spare', 'occupy', 'sack']) if (L[k] && !RUIN[p]) { const own = L[k]; L[k] = (S, x) => (x && x.from === 'grey' ? EMPTY[k][sortOf(p)] : typeof own === 'function' ? own(S, x) : own); }
  // a town that turned you out by itself was not stormed; and a small power that has its only seat back was never abroad
  const own = L.lostFoe;
  L.lostFoe = (S, x) => {
    const f = foeOf(x), small = HOUSE[f] && HOUSE[f].kind === 'minor' && SEAT_OF[f] === p;
    return !RUIN[p] && ((x && x.how === 'revolt') || small) ? RISEN[sortOf(p)] : typeof own === 'function' ? own(S, x) : own;
  };
}
const NAMED = { drownedfens: 'the Drowned Fens', palefen: 'the Pale Fen' };
// how a sentence says it: "in the Drowned Fens", "in Rustmoor"
export const theName = p => NAMED[p] || (PROVINCES[p] ? PROVINCES[p].name : '');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
export function placeLine(S, kind, x) {
  const L = PLACES[x && x.p], A = x && before(S, kind, x) ? AGAIN[kind] : null, t = L && L[kind] && ((A && A[sortOf(x.p)]) || A || L[kind]);
  if (!t) return '';
  const f = kind === 'lostFoe' ? foeOf(x) : x.from, own = ownerName(S, f), who = f === 'rebels' ? 'the rebels' : own && own.replace(/^the /, '') === (PROVINCES[x.p] || {}).name ? 'its own people' : own || 'an enemy';
  const put = (text, k, v) => text.replace(new RegExp('(^|[.!?]["\\u201d]? )?\\{' + k + '\\}', 'g'), (m, a, at) => (at === 0 ? cap(v) : a === undefined ? v : a + cap(v)));
  return put(put(typeof t === 'function' ? t(S, x) : t, 'p', theName(x.p)), 'foe', who);
}
