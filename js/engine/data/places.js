// What is seen and said when a province changes hands: one scene for every place on the map. SPOILERS in tone, none in fact.
//
//   PLACES[p].taken     the hour it opens its gates to you               62 words at most
//            .spare .occupy .sack   what follows from the answer          45
//            .cleared   instead of `taken`, when it is won from the Grey  55
//
// Each is a string or (S, x) => string, x = { p, from }. placeLine(S, kind, x) does all of it: picks the text, and fills in {p}.
// The other tokens are left for fmt(). How a town was lost and how it came home is told by the cards (FELL and HOME in events/places.js).
// Ruins have no spare, sack or cleared. Cinderfell is not here: with it the reign ends.
import { PROVINCES } from './provinces.js';

const flag = (S, k) => (S && S.flags && S.flags[k]) || 0;
const held = (h, theirs, other) => (S, x) => { const t = x && x.from === h ? theirs : other; return typeof t === 'function' ? t(S, x) : t; };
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
    land: `You let it be known that everybody who had a house in {p} may come home. That evening three families arrive. They could have a whole street each. They go from door to door with a torch, and then they all sleep in the same house.`,
    quay: `You want to give the old families of {p} their keys back. Only one man comes. He owns half of the harbour, and has brought the papers to prove it. He stands by the water until dark, and calls out names. Nobody answers.`,
    hold: `You send for the old council of {p}. Two men and a widow come. They're the only ones who got away. You give them back their hall, and tell them that they may rule the town again. "Which town?" asks the widow.`,
  },
  occupy: {
    land: `Your soldiers move into {p} and light a fire in every house. From the road it looks like any town at supper time. There's enough space for every man to have a house to himself. They sleep ten to a room.`,
    quay: `Your soldiers break the ice in the harbour of {p}, and leave one man on guard. At midnight he rings the harbour bell, just to hear something. Far away a dog barks. All along the water your men lean out of the windows and cheer.`,
    hold: `Your soldiers search {p} by torchlight. When they've looked through a house, they chalk a cross on its door. By midnight there's a cross on every door, and they haven't found anybody alive. The captain asks you if his men may sleep outside.`,
  },
  sack: {
    land: `There's nobody left in {p} to stop your soldiers. They load up ploughs, clocks and linen. One soldier finds a doll. The others tell him that it's worth nothing, and he puts it inside his shirt. By dark they've even taken the beams out of the roofs.`,
    quay: `Your soldiers take everything out of {p}. On the road home they meet the first families, who have walked for a week to get back there. They step aside for your carts. They can see their own furniture on them.`,
    hold: `Your soldiers take everything out of {p}, even the bells and the door hinges. One soldier finds his own mother's name on a door. He goes in alone, and comes out with nothing. The others leave that house as it is.`,
  },
};
// The same thing has happened to the same place before, in the same way. S.towns (js/engine/towns.js) keeps the count.
const AGAIN = {
  taken: {
    land: `You have taken {p} once more. You still know the way from the last time. An old man is sitting by the road with a bundle on his knees. It's your flag. When the enemy came he hid it for you, he says, under his floor. He wasn't sure if you would want it back. It has got a little damp.`,
    quay: `You have taken {p} once more. "It's them again!" somebody calls from the harbour wall. Nobody rings the alarm bell, and the shops stay open. A woman who sells eels looks up at you from her knife. "The eels cost the same as the last time," she says. "The others paid the same too." Then she goes on cutting.`,
    hold: `You have taken {p} once more, and your soldiers still know their way around. Over the guardroom door there's a row of scratches, one for every time that somebody has conquered the town. Under it a man is standing on a stool, with a nail in his hand. He's waiting politely until you've gone by. Then he'll make the next one.`,
  },
  cleared: `You have won back {p} from the mist once more. Since the last time people had moved in again, and swept the main street. Their broom is still leaning against a wall, covered in ice. But the people are gone. Your men go from door to door. The last time they broke the doors open. This time they knock first.`,
  spare: `The leaders of {p} bring you the paper that you signed the last time. It says that they may go on ruling here. They've kept it flat, between two boards. Under your name there's just enough space to sign it again.`,
  occupy: `Your soldiers move back into their old barracks in {p}. On the table there's a loaf of bread, and a note from the enemy soldiers who have just left: "Mind the third step." Your own men had left them the same note the last time.`,
  sack: `There's less to steal in {p} than the last time. People have left their doors open, so that your soldiers don't have to break them again. Each family sits outside, on the one chair that it still has, and tells your men what was taken last time.`,
};

const RUIN = { solmere: 1, eskhold: 1, palefen: 1 };         // nobody lives there who could remember
function before(S, kind, x) {
  const T = (S && S.towns) || {}, n = k => (T[k] && T[k][x.p]) || 0, L = (T.last && T.last[x.p]) || {};
  if (RUIN[x.p]) return false;
  if (kind === 'cleared') return n('won') > 0 && L.from === 'grey';
  if (kind === 'taken') return n('won') > 0 && x.from !== 'grey' && L.from !== 'grey' && L.how !== 'sack';
  return n('won') > 1 && x.from !== 'grey' && !!L.same;                 // spare, occupy, sack: by now the town is taken, and this is the second time
}
// ---------------------------------------------------------------------------------------- the places, from the north down
export const PLACES = {
  eskhold: {
    taken: `Eskarne is yours, the city in the north that froze to death in one winter, more than twenty years ago. The gate stands open. The street signs are still up, and the trays are still set out at the baker's. Nobody lives here. But in the square there are hundreds of graves in straight rows, and somebody has swept the snow off them.`,
    occupy: `Your soldiers refuse to sleep in the empty houses. They put up their tents in the square, close together, with fires all around. In the evening every door on the square was open. In the morning half of them are shut, and nobody has heard a thing.`,
  },
  palefen: {
    taken: `The Pale Fen is yours, the great marsh in the north. It's sixty miles of frozen reeds, with one road of logs through the middle. There's no town here, and nobody who could surrender to you. Your scouts found only a hut beside the road. It was empty. But the ashes in the stove were still warm.`,
    occupy: `You leave a few soldiers in the hut, to guard the road. That night the reeds begin to move, as if a great crowd were walking through them. There's no wind. The soldiers build up their fire. Then they think again, and put it out.`,
  },
  lastlight: {
    taken: `Lastlight is yours again, your fort in the north, with the village below it. The enemy has fled over the wall on ropes. Your old guards are standing in the yard, very thin. They were kept there to chop wood. Their sergeant hid his watch book, and wrote in it every night. It says who in the village helped the enemy.`,
    spare: `There won't be any trials. Two people in the village had shown the enemy the back gate, and everybody knows which two. You let them keep their houses. That night the sergeant puts them on guard on the wall, between men whose brothers died there.`,
    occupy: `You send the old guards home to rest, and put new men on the wall. They've never seen the mist. By midnight they've doubled the guard by themselves. One asks the old sergeant how you know that it's coming. "It gets quiet," he says.`,
    sack: `The village gave the enemy food, because it was forced to. Your soldiers don't care why. They block the doors, and burn the people in their houses. The old guards have to stay in the fort. From the wall they can see whose houses are burning.`,
    cleared: `You have won back Lastlight, your fort in the north, from the mist. The gate is locked from the inside, and you have to break it down. Two hundred cups hang on their hooks. On the tower dry wood is stacked for the beacon. But there's nobody left here to light it.`,
  },
  highdelve: {
    taken: held('stonekin',
      `Highdelve is yours, the miners' city inside the mountain. Its stone door is a yard thick, but they've opened it for you. Hundreds of miners are sitting along the walls by candlelight. They've laid their axes on the floor. "There's a back door too," says Elder Dagny, who leads them. "You'll want to guard that one as well." She tells you where it is.`,
      `Highdelve is yours, the miners' city inside the mountain. Its stone door is a yard thick, but they've opened it for you. Hundreds of miners are sitting along the walls by candlelight. They've laid their hammers on the floor. "There's a back door too," says the oldest. "You'll want to guard it. The last ones forgot."`),
    spare: `The masters of the mine keep their hall. They want your promise cut in stone, because paper burns. A boy with a chisel does it, word by word. At the end of every line he stops, and asks you if you really mean that.`,
    occupy: `Your soldiers move into the tunnels. The miners don't say a word to them, not even about which tunnels are dangerous. Before midnight a roof comes down, and eleven of your men are dead. "We would have told you," says the oldest miner. "Nobody asked."`,
    sack: `Your soldiers line the miners up along two walls, and ask them where the silver is. They kill everyone who doesn't answer. Nobody answers. By morning they've come to the end of the first wall. Then they start on the second.`,
    cleared: `You have won Highdelve from the mist, the miners' city inside the mountain. It takes your men two days to open the frozen stone door. They call into the tunnels, and nobody answers. On the inside of the door there are hundreds of marks from hammers. People had tried to get out.`,
  },
  saltreach: {
    taken: `Saltreach is yours, the harbour where the salt comes from. But the houses are empty. The whole town has fled onto the wet sand in front of the sea, where no horse can follow them. The man who runs the salt works has come back alone to speak to you. The tide is coming in, he says. Could you decide quickly?`,
    spare: `The people come back with the water already up to their knees. The old manager keeps the salt works, and tells you how much money they make in a year. Later your clerk reads his books. It's exactly twice as much.`,
    occupy: `The people may come back from the sand. You put guards on the salt and on the boats. That evening the guards find a neat hole in every boat. The fishermen made them before they knew whose army it was, they say. They're very sorry.`,
    sack: `Your soldiers don't even have to go out on the sand. They wait on the shore until the tide comes in. By dark everybody out there has drowned. Then the soldiers search two hundred empty houses, where the supper is still warm.`,
    cleared: `You have won Saltreach from the mist, the harbour where the salt comes from. Nobody is left. Even the salt water has frozen. In the smokehouses thousands of herring hang in rows, as good as new. Your soldiers have been hungry for a week. None of them will touch one.`,
  },
  irontor: {
    taken: held('varkald',
      S => `Irontor is yours, the Baron's iron town in the mountains. You could hear its hammers for ten miles, and now they've stopped. The smiths are lined up on the great stairs in their leather aprons. They're watching you. ` +
        (flag(S, 'ulric_dead') ? `At the top Runa, the Baron's widow, is sitting in his chair. She won't come down. You'll have to go up to her.` : flag(S, 'ulric_jailed') ? `At the top stands the Baron's chair. He's in your jail, but his hat is lying on the seat. Nobody has dared to move it.` : `At the top Baron Ulric is sitting in his chair. He won't come down. You'll have to go up to him.`),
      `Irontor is yours, the iron town in the mountains. You could hear its hammers for ten miles, and now they've stopped. The smiths are lined up on the great stairs in their leather aprons. At the top there's a big chair, screwed to the floor. You ask whose chair it is. The smiths look at one another. "Today it's yours," says one of them.`),
    spare: `The masters of the iron works keep their keys. One of them drinks to your health. The others look at their boots. Before midnight the hammers start again. {marshal} lies awake and wonders if they're making ploughs or swords.`,
    occupy: `Your guards stand in the mine with lanterns, and the miners walk past them without a word. In the morning a guard is lying dead at the bottom of the long ladder. Twelve miners saw him slip. All twelve tell it in the same words.`,
    sack: `The masters of the iron works say that there's no silver. Your soldiers throw the masters' eldest sons down the mine shaft, one by one. After the second one the masters remember where the silver is. By evening every furnace in the town is cold.`,
    cleared: `You have won Irontor from the mist, the iron town in the mountains. The furnaces went cold so quickly that the iron split them open. The hammers are lying on the anvils, as if everybody had just gone to supper. But nobody is left. Below you the mine is filling with water.`,
  },
  harrowdale: {
    taken: `Harrowdale is yours again, the valley where your bread comes from. These are your own people. But they're standing on Harrow bridge with their hands up, because the enemy taught them to. The barns are locked, and the enemy took the keys with him. A woman gives you a loaf. It's mostly sawdust. She says that she's sorry about it.`,
    spare: `One man in the valley kept the enemy's accounts. He also told them which farmer was hiding grain, and they hanged the farmer. This man may keep his house. The next morning he meets the farmer's widow in the middle of Harrow bridge. It's a narrow bridge.`,
    occupy: `There are guards at every barn again, and this time they're yours. A farmer counts them. It's two more than the enemy had. Your captain tells him how much of his own barley he may keep. It isn't enough to sow his field.`,
    sack: `Your soldiers take all the barley, even the seed for next spring. A farmer stands in their way and holds up his tax receipts. He has paid your family for twenty years. In the evening the receipts come floating down the river, and then the farmer's body.`,
    cleared: `You have won back Harrowdale, the valley where your bread comes from, from the mist. Every door is open, and nobody is left. The barley that they never harvested has sown itself, and come up in the middle of the road. In the mill there's a cup on the windowsill. The spoon is frozen into the tea.`,
  },
  tollgate: {
    taken: `Tollgate is yours, the town with the great gate across the east road. Nobody here can remember the gate being shut, but it's shut today. The toll clerks stand in front of it with their cash boxes open, to show you that they haven't stolen anything. Behind them stands the whole town. They want to know what you will charge them for living here.`,
    spare: `The captain of the gate keeps his job, and his house with the window over the road. He thanks you, and pays his men everything that he owes them, while you watch. By bedtime he has asked your clerk twice how often you'll be coming by.`,
    occupy: `Your soldiers run the gate now, and they throw knives at the old captain's shield. All evening they search the carts for hidden weapons. The drivers hold their arms out from their sides before anyone has told them to. They've been searched by soldiers before.`,
    sack: `There's only one road out of Tollgate, and the gate is shut across it. Your soldiers start at both ends of the street and work toward the middle. By morning the town has burned down. Only the gate still stands, and they hang its captain from it.`,
    cleared: `Tollgate is yours, the town with the great gate across the east road. Nobody is left there. It takes six men to lift the gate, because the hinges are full of ice. Behind it stands a long line of carts, without horses. In the toll house the clerk's last sum is half done.`,
  },
  rustmoor: {
    taken: `Rustmoor is yours, a poor town that lives from its iron mine. The iron has turned everything red: the water, the sheep, even people's hands. They've been conquered before, and they know what soldiers want. So they've carried everything they own out into the road and put it in heaps, to save you the trouble. Beside each heap stands a family, waiting.`,
    spare: `You tell the families to carry their things back indoors. The squire keeps his big house and his iron mine. He waits politely until you've gone in to supper. Then he has a miner whipped. The man had bowed to you before he bowed to him.`,
    occupy: `Your captain lives in the squire's house now. You need iron, so the miners have to work twice as long. It was the same under the squire, says the foreman. He only wants to know where to send the bodies. Three men have died this week.`,
    sack: `Your soldiers soon have the heaps in the road. Then they start on the people. Toward dark it rains, and red water runs down the street. It always does here. Women come out with lanterns to see if it's only the iron, or blood.`,
    cleared: `Rustmoor is yours, the town with the iron mine. Nobody is left. The stream, which was always red from the iron, has frozen red all the way down the hill. In the top field the sheep are still on their feet, close together. Your men go up to fetch them. Every one is frozen solid.`,
  },
  heronsquay: {
    taken: held('merrow',
      `Heron's Quay is yours, the richest harbour there is, and the home of the bank. Sixty ships lie at anchor with their sails down. Lady Ysolde of Merrow, who owns the bank, is waiting for you on its steps with the key in her hand. "I've had the whole city valued," she says. "I thought you would want to know the price."`,
      `Heron's Quay is yours, the richest harbour there is, and the home of a famous bank. Sixty ships lie at anchor with their sails down. The clerks of the bank stand on the steps in a neat line, and each one holds out a key. You're not the first conqueror they've bowed to. They've become very good at it.`),
    spare: `The great families keep their houses and their money. They thank you with a dinner, with six kinds of fish. While you're eating, their servants buy every cabin on the ships going south. By morning half the gold in the city has left.`,
    occupy: `Your soldiers guard the gold in the bank. Every clerk works with a spearman behind his chair, and nobody makes a single mistake. But that night a ship leaves the harbour without a light, very low in the water. Nobody can tell you what it carried.`,
    sack: `Your captains divide up the streets. The pepper warehouses burn, and the smoke makes people cry two miles away. The clerks of the bank are chained to their account books and pushed off the long pier. All night the tide washes up loose pages.`,
    cleared: `Heron's Quay is yours, the great harbour with the bank. Nobody is left there. Sixty empty ships lie frozen in the ice. In the bank the door to the gold stands open, and not one coin is missing. A sergeant picks one up. It's so cold that it takes the skin off his fingers.`,
  },
  goldstrand: {
    taken: `Goldstrand is yours, the town where ships are built. But every ship in the yard is burning. The shipbuilders set fire to them when they saw your flags on the road, so that you wouldn't get them. It was two years' work. Now they wait in the smoke for their punishment. The master builder gave the order himself, and he can't stop crying.`,
    spare: `The master builder keeps his shipyard, and swears to be loyal to you. By sunset your flag flies over the harbour, beautifully sewn. Nobody sews like that in one afternoon. The town keeps a chest, with a flag in it for everybody who might ever conquer it.`,
    occupy: `You want new ships. Soldiers march the builders to the yard, and they work hard and never complain. One night an old sailor of yours looks closely at the first ship. Every peg is half an inch too short. It would have fallen apart at sea.`,
    sack: `Goldstrand is built of dry wood and tar, and one torch is enough. The fire runs through the shipyard and into the streets. People run to the sea to save themselves. But the tar has run into the harbour, and the water is burning too.`,
    cleared: `Goldstrand is yours, the town where ships are built. Nobody is left there. The half-built ships are white with frost from end to end. Somebody had been filling the cracks in one of them with tar. His hammer still lies there. In the hard tar in his pot is the print of his hand.`,
  },
  crownmarch: {
    taken: `Crownmarch is yours, the land where the best horses come from. But the horses are gone. When your army came in sight, the grooms opened all the gates. A thousand horses are running free over the hills. The horse-master stands by the empty field. You're welcome to the town, he says. The horses were never his to give.`,
    spare: `The horse-master keeps his stables. By dark some of the horses have come home by themselves. He brings you a grey mare on a silk rope as a present. {marshal} looks her over, and tells you that the really good ones are still up in the hills.`,
    occupy: `Your soldiers catch the horses and burn your mark into them. The boys who raised the horses have to hold them still. One horse kicks a soldier, and he dies. So they shoot the horse, and then they whip the boy who was holding it.`,
    sack: `Your soldiers can't take all the horses, and they won't leave any for the enemy. So the archers shoot them from the fence. Then the town is set on fire. The grooms burn with the stables, because they had stayed to keep the last horses calm.`,
    cleared: `Crownmarch is yours, the land of the horses. No people are left, and no horses. The stable doors were kicked down from inside. Out on the hills you find a ring of bones, with all the heads to the outside. The bones in the middle are small. The horses had put their foals there.`,
  },
  goldmead: {
    taken: `Goldmead is yours, the richest farmland there is. It has no walls and it never fought, because every conqueror needed its bread. The whole place smells of baking. The millers are waiting at the crossroads with the accounts for every field. They've fed five armies so far. They only ask how many you are, and whether the men will be sleeping in the barns.`,
    spare: `The rich farmers keep their land, and the poor ones go on working for them. One poor farmer had walked ahead of your army and told everybody that you would be different. Now he walks home. His landlord is standing at the gate, waiting for him.`,
    occupy: `You send a clerk into every barn. By dark they've found hidden grain under floors, behind false walls and in two coffins. Nobody in Goldmead has gone hungry for three generations. Now people stand along the lanes and watch the carts take their bread away.`,
    sack: `Nobody has ever plundered Goldmead, and the people don't know what is coming. They lay their tables and offer your soldiers supper. In the morning the food is still there, untouched. The people who cooked it are dead, and the mills have burned all night.`,
    cleared: `Goldmead is yours, the richest farmland there is, and nobody is left there. The wheat is still standing, white with frost, and it breaks like glass when your horse touches it. Under the trees a long table is laid for a wedding. You try to pick up a loaf of bread. It's frozen to the table.`,
  },
  redwater: {
    taken: `Redwater is yours, the brick town across the river. The ferryman is already waiting to take you over. Last night he took the enemy's soldiers away. On the other side stand the seven men of the town council, with their gold chains around their necks. They welcome you warmly. They've also written you a list of neighbours whom you should arrest.`,
    spare: `The seven councillors keep their gold chains and their town. You put their list away, and don't say whether you've read it. By supper each of the seven has come to you alone. Each one asks whether there's another list, with his own name on it.`,
    occupy: `Your captain reads the council's list. There are thirty names on it, and most of these people only lent the councillors money. He arrests them all anyway. That night there's a light behind every window in Redwater. Everybody is writing a list of their own.`,
    sack: `Your soldiers have heard that the town's silver is hidden in the big brick oven. They send the seven councillors in to get it. The oven is still red hot, and nobody comes out. There wasn't any silver. All night the ferry carries stolen goods away.`,
    cleared: `Redwater is yours, the brick town on the river, and nobody is left there. The river is red ice from one side to the other, with the ferry stuck in the middle. On the ferry stands a cradle. It's empty. Nobody knows whether the child got across.`,
  },
  solmere: {
    taken: `Solmere is yours, or what is left of it. Until a hundred years ago emperors ruled the world from here. Now goats sleep in the law courts, and a few hundred families live in the ruins, under old stairs. In the middle is a deep black pit. "Everybody wants to see it," says an old man. "Don't stand too close."`,
    occupy: `Your soldiers move into the ruins. Every street in Solmere leads to the black pit. It has no smell, and nothing moves in it, but the goats won't graze near it. One of your guards asks to stand somewhere else. He can't tell you why.`,
  },
  drakespire: {
    taken: held('dravane',
      S => (flag(S, 'seraphine') === 'failed'
        ? `Drakespire is yours, the black castle of Queen Seraphine. She asked you for soldiers against the mist, and you told her no. She didn't live through it. Seven hundred of her guards kneel on the great stair as you ride up. The steward gives you every key except one. That's the Queen's bedroom, he says. He asks you to leave it shut.`
        : `Drakespire is yours, the black castle of Queen Seraphine. Seven hundred of her guards kneel on the great stair as you ride up. But the Queen has got away on her dragon. On top of the tower, where it slept, the stone is still warm. All over the town people stand on their roofs and watch the sky. They think she's coming back.`),
      `Drakespire is yours, the black castle where the Queen of Dravane lived with her dragon. The people kneel on the great stair before anyone tells them to. They've had other masters since the Queen, and they know how it's done. On top of the tower the dragon's straw is still lying there. Nobody has dared to clear it away.`),
    spare: `The old families keep their great houses. They kneel to you in the same order in which they used to kneel to the Queen. At supper there's a place laid for you, and another one beside it, for her. The servants fill both glasses.`,
    occupy: `You sleep in the Queen's bed. On the roof stands a double guard with buckets of water, in case a dragon comes. Twice in the night every dog in the town lies down flat, and you lie awake and listen. Both times it's only the wind.`,
    sack: `The Queen's guards had opened the gate because they were promised their lives. Your soldiers kill them on the great stair, one by one. It takes all day, and the steps have to be covered with sand. Then the soldiers go down into the town.`,
    cleared: S => (fellFrom(S, 'drakespire') === 'dravane' && flag(S, 'seraphine') !== 'failed'
      ? `Drakespire is yours, the black castle of Queen Seraphine. In the great court is a wide ring of burned stone. Her dragon had breathed fire all around it, to keep the mist away from the people in the middle. Their cups are still there, and a wooden horse. Nobody knows what became of them.`
      : `Drakespire is yours, the strongest castle in the world, and nobody is left in it. In the great court lies a heap of furniture, higher than a house: tables, beds, doors. The people had made a fire of everything they had. Only one side is black. The fire went out before the rest could burn.`),
  },
  lanternford: {
    taken: held('lanternford',
      `Lanternford, the free city with the long bridge, is yours. Its people voted on it: 602 wanted to open the gates to you, and 600 wanted to fight. Now they're all standing in the fish market to hear what happens next. Odile Tarn, who leads their votes, has taken off her silver chain. "Next question," she says, and then her voice fails.`,
      `Lanternford, the city with the long bridge, is yours. Its people voted on it: 602 wanted to open the gates to you, and 600 wanted to fight. They have always voted on everything, whoever their ruler was. Now they're all standing in the fish market. They want to know if they may go on voting under you.`),
    spare: `The city council may stay. But in Lanternford the council votes on everything, and now it has to vote on your first order. They argue until midnight, and they shout. Your captain asks if he should go in. At one o'clock he asks again.`,
    occupy: `Your soldiers lock the council hall, and voting is forbidden. In the evening the people still come to the fish market, as always, and stand there without a word. Your captain asks who wants to stay here all night. Every hand goes up.`,
    sack: `Your soldiers hang the twenty councillors from the twenty lamps on the bridge, and rob every rich house in the city. In the evening the old lamplighter comes with his ladder. By law the lamps must burn every night. He lights all twenty.`,
    cleared: `Lanternford is yours, but every lamp on its long bridge is out, and nobody is left in the city. A paper is lying on the table in the council hall. It's their last vote: "We stay." Three pages of names stand under it. They had bolted the door from the inside. Now it's open.`,
  },
  candlemarch: {
    taken: `Candlemarch is yours, the town where nuns make the candles for every shrine in the south. It smells of honey and hot wax. Your soldiers walk in among the nuns, but they go on working, and not one of them looks up. At the far end their leader, the prioress, is praying out loud. She's asking heaven to forgive you.`,
    spare: `The prioress may go on leading the nuns. That night she holds a service for peace, with your officers in the front row. She reads out the names of everybody they killed here. It takes an hour. Then she reads out your officers' names.`,
    occupy: `Your soldiers move in and sleep between the wax kettles. One of them buys a candle from a young nun, and asks her to pray for his brother. She asks what the brother is called. "Good," she says. "Now I know who to pray against."`,
    sack: `Your soldiers steal the silver and set fire to the candle store. Burning wax runs down the street like water, and nineteen people can't get away from it. In the morning it's hard and white again. The dead are still standing in it, up to their knees.`,
    cleared: `Candlemarch is yours, the town of the nuns who made candles. Nobody is left. Ten thousand candles hang in the nuns' house, and the frost has split every one. Behind the house stand the beehives. Your sergeant kneels down and puts his ear to each of them, all along the row. He can't hear a single bee.`,
  },
  thornwood: {
    taken: `Thornwood is yours, a village high up in the trees. At first you see only trunks, because the people have pulled up their ladders. Then the ladders come down, one after another, without a word. The archers climb down and lay their bows on the ground. You had thought that there were fifty of them. There are six hundred.`,
    spare: `The foresters may keep their wood and their own leaders. They give you a hut on the ground to sleep in. All night you hear them talking above you, from tree to tree. When your guard coughs, they stop. Then they go on, a little farther away.`,
    occupy: `Your captain orders everybody down to the ground, where he can count them. By dark three hundred families are sitting under the trees with their blankets, and it's raining. Your soldiers sleep in the tree houses. They've pulled up the ladders behind them.`,
    sack: `Your soldiers saw through the big trees while the houses are still up in them, with the people inside. Each oak pulls down the next one when it falls. They go on sawing in the dark. By morning nobody is calling for help any more.`,
    cleared: `Thornwood is yours, the village high up in the trees. But the cold has split the trees from top to bottom, and the houses stand open like cupboards. The tables are set for supper. Nobody is there. All the ladders are down. The people must have climbed down by themselves, and nobody knows why.`,
  },
  dawnspire: {
    taken: held('sarn',
      S => `Dawnspire, the holy city of Sarn, is yours. All its bells stop when you ride through the gate. Thousands of people are kneeling in the streets and won't move for your horses. So you walk up to the great shrine. ` +
        (flag(S, 'malachar_held') || flag(S, 'malachar') === 'stays' ? `An old priest` : `The Luminary, who rules here,`) + ` gives you a hand on the last step. "You must be so tired," he says.`,
      `Dawnspire, the holy city, is yours. All its bells stop when you ride through the gate. Thousands of people are kneeling in the streets and won't move for your horses. So you walk up to the great shrine. An old priestess gives you a hand on the last step. "They're praying," she says, "that you'll be the last one."`),
    spare: `The priests may keep the city. That night they thank heaven in the great shrine for sending you here, because now you can become a better person. Ten thousand people say amen. When you come out, your guards have taken off their helmets.`,
    occupy: `Your soldiers lock the great shrine and guard its doors. People come and kneel in the street outside, more of them every hour. By midnight the whole city is kneeling there. Your captain asks what he should do if they all stand up.`,
    sack: `Nobody may be hurt inside the great shrine, so the people have all run in there. Your soldiers wait outside until noon. Then they go in and kill hundreds. Afterwards they scrape the gold off the walls, as high as they can reach.`,
    cleared: `Dawnspire, the holy city, is yours. One bell is ringing, but it's only the wind. Nobody is left. In the great shrine the ice is waist deep, with thousands of candles frozen in it. Where the holy fire used to burn there's a black hole. The people had pulled all the benches close around it.`,
  },
  stagholt: {
    taken: held('hollin',
      `Stagholt is yours, the great wooden hall of the forest people. Its doors are open. The archers have left their bows in a heap outside and gone away among the trees. Only Thane Rowan, their ruler, is still in the hall. He has put out a second chair for you, and waits until you sit down. "Well," he says. "What did you come for?"`,
      `Stagholt is yours, the great wooden hall of the forest people. Its doors are open. The people are sitting on their benches as if you were a guest. An old woman tells you that other rulers have taken this hall before you. They're all gone, and the forest people are still here. She asks if you'd like the big chair too.`),
    spare: `The forest people may keep their hall and their own leaders. They bring you apples and deer meat, but nobody thanks you. An old man comes to your captain. The soldiers are standing on the roots of his oak, he says. Would they please get off it?`,
    occupy: `Your captain lights fires in the middle of the wooden hall to keep his men warm. The forest people have never allowed that. They all get up and go outside. At midnight they're still standing in the rain, with their backs to the door.`,
    sack: `The whole town is made of wood, and your soldiers set fire to it. The great hall burns from the roof down. People have to run out through the gaps between the houses. Your soldiers wait there with their swords. Very few get through.`,
    cleared: `Stagholt is yours, the great hall of the forest people. Nobody is left. The doors are open, and thick frost covers the benches. Three hundred deer are lying on the floor, close together, with their legs under them. Your men go in on tiptoe so as not to scare them. But the deer are frozen.`,
  },
  pilgrimsway: {
    taken: `Pilgrimsway is yours, the town on the road to the holy city. Every house is an inn for pilgrims, and every inn is full. The pilgrims can't leave because of your army, and more arrive every hour, because nobody has told them about the war. Sick people are lying all along the street. They ask your soldiers if this is where they'll be healed.`,
    spare: `The innkeepers may go on running the town, and you let the pilgrims travel on. But now the innkeepers sell them bread for three times the price, and say that it's your new tax. The pilgrims will tell that story all the way to the sea.`,
    occupy: `Your soldiers guard every inn. Any pilgrim could be a spy, so the sick have to wait outside the south gate until they've been questioned. By dark your clerk has questioned thirty of them. Another five have died while they were waiting.`,
    sack: `Your soldiers kill townspeople and pilgrims alike. The sick are lying in rows in the street and can't run away. When they see what's coming, they begin to sing. It takes nearly an hour until nobody is singing any more.`,
    cleared: `Pilgrimsway is yours, the town of inns for pilgrims. Nobody is left. Hundreds of crutches are lying on the road, as if the sick hadn't needed them any more. In the biggest inn you find the guest book. On the last page stand two hundred names. Beside each one, somebody has written: "Leaving tonight."`,
  },
  whitestrand: {
    taken: `Whitestrand is yours, a fishing village where everything is painted white, the houses and even the boats. The women have locked themselves in the chapel. Sixty men are standing in front of it with their oyster knives, and their hands are shaking. They want to surrender, the priest tells you. They just don't know how it's done.`,
    spare: `The village may go on as before. That night everybody paints their front door white again, for a new start. Only one door stays as it is. The man who lives there had told them to trust you and let you in. They won't forgive him.`,
    occupy: `Your soldiers move into the white houses. By evening there are dirty finger marks all along the street. The women come out with buckets and paint over each one. Your captain is leaning against a wall. They stand there with their brushes and wait.`,
    sack: `There isn't much to steal, only sixty boats, some oysters and a silver cup. That makes your soldiers angry, and they kill the men on the beach. All night the sea washes the blood away. In the morning the sand still isn't white.`,
    cleared: `Whitestrand is yours, the fishing village where everything is painted white. Then you see that the white is frost. The shirts on the clotheslines are frozen stiff, and the sea is ice. The people had pushed their boats down to the water, with the oars in. Not one boat got away.`,
  },
  drownedfens: {
    taken: held('fens',
      `The Drowned Fens are yours, the marsh where robbers live on three hundred houseboats. But when your soldiers have waded through the mud, all the boats are gone. In the evening one comes back. Cutter Maud, who leads the robbers, is sitting on its roof. "You've won a wooden dock," she says. "The rest of us floats. What'll you do about that?"`,
      `The Drowned Fens are yours, the marsh where robbers live on three hundred houseboats. But when your soldiers have waded through the mud, all the boats are gone. In the evening one comes back, with an old woman in it. "The last ones who won this place hanged my son from that dock," she says. "What do you do to people?"`),
    spare: `The boat people may keep their own leaders. They swear to rob only your enemies from now on, and ask you for a list of them. That night they empty a grain boat down to the last sack. It was yours. They say they're very sorry.`,
    occupy: `Your soldiers chain the three hundred houseboats together, so that none can slip away. At night the tide lifts them all at once and lets them down again, and every chain screams. Nobody in the marsh can sleep, not even your soldiers.`,
    sack: `The boat people hide in the tall reeds, as always. But the reeds are dry, and your soldiers set fire to them. Then your archers wait at the only way out of the marsh. The boats come out of the smoke one at a time.`,
    cleared: `The Drowned Fens are yours, the marsh of the boat people. The water is frozen hard, and you can walk from one houseboat to the next. They're all empty. Beside every door there's a hook for a lantern, but no lantern. The people must have left at night. Nobody knows where they went.`,
  },
  elderglade: {
    taken: `Elderglade is yours, the oldest village in the forest. Every family there has its own tree, and buries its dead under it. Now they're all standing beside their trees, and they've left the houses open for you. Only a small boy is waiting at a door. He shows you where the food is. He thinks that you're going to live with them.`,
    spare: `The village may keep its old leaders and its old law: nobody cuts down a living tree. But your builders need wood, and they've chosen a big oak. The oldest woman in the village is standing in front of it. She has a stick.`,
    occupy: `Your soldiers need wood. They put stakes in the ground to show how many trees will be cut down. By dark somebody has moved the stakes back fifty steps. A woman stands beside the last one. Her mother is buried under the next tree.`,
    sack: `Your soldiers want to know where the silver is buried. The old people say that they've never buried anything except their dead. Your soldiers don't believe it. They dig under every tree, all night long. In the morning they know that it was true.`,
    cleared: `Elderglade is yours, the village where every family has its own tree. You can't hear a single bird. Green leaves are lying under the ice, because they all fell in one night. The old people had gone to stand beside their trees. They're under the ice too. You lead the wagons around them.`,
  },
};

// ---------------------------------------------------------------------------------------- how the engine asks
for (const p of Object.keys(PLACES)) {
  const L = PLACES[p];
  // nobody is left to spare or to rob where the Grey has been
  for (const k of ['spare', 'occupy', 'sack']) if (L[k] && !RUIN[p]) { const own = L[k]; L[k] = (S, x) => (x && x.from === 'grey' ? EMPTY[k][sortOf(p)] : typeof own === 'function' ? own(S, x) : own); }
}
const NAMED = { drownedfens: 'the Drowned Fens', palefen: 'the Pale Fen' };
// how a sentence says it: "in the Drowned Fens", "in Rustmoor"
export const theName = p => NAMED[p] || (PROVINCES[p] ? PROVINCES[p].name : '');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
export function placeLine(S, kind, x) {
  const L = PLACES[x && x.p], A = x && before(S, kind, x) ? AGAIN[kind] : null, t = L && L[kind] && ((A && A[sortOf(x.p)]) || A || L[kind]);
  if (!t) return '';
  const name = theName(x.p), text = typeof t === 'function' ? t(S, x) : t;
  return text.replace(/(^|[.!?]["\u201d]? )?\{p\}/g, (m, a, at) => (at === 0 ? cap(name) : a === undefined ? name : a + cap(name)));
}
