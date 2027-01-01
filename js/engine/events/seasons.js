// Omens, the turning year, and what became of a wonder. Invented names begin with T to Z.
// SPOILERS: an omen is innocent on the day. Read voice.md, section 3, before you touch one.
import { decision, wall } from '../events.js';
import { chose, emberLog, emberSpent, flag, owns, revealed, seen, status, who } from '../data/storylib.js';

const SPRING = 0, SUMMER = 1, AUTUMN = 2, WINTER = 3;
const is = (S, q) => S.t % 4 === q;
const war = S => Object.keys(S.houses || {}).some(h => status(S, h) === 'war');
const before = (S, from) => !revealed(S) && S.t >= from;
const wonder = (S, whys) => emberLog(S).filter(e => whys.indexOf(e.why) >= 0)[0] || null;
const since = (S, whys) => { const e = wonder(S, whys); return e ? S.t - e.t : -1; };
const blessed = S => { const e = wonder(S, ['bless', 'thin_harvest']); return (e && e.p) || 'harrowdale'; };

// ======================================================================================== omens
decision({
  id: 'omen_fetches', kind: 'omen', act: [1, 2], title: "The fire that needs no wood", scene: 'hearth', speaker: 'petitioner', speakerName: "Tilly, five years old",
  when: S => before(S, 2),
  text: `Once a year the children of the town may come down to see the magic fire under your castle. Today a girl of five, called Tilly, walked all the way around it. Then she came to you.\n"There isn't any wood," says Tilly. At home it's her job to fetch the wood, so she knows how much a fire eats. This one is as big as a house. "Who fetches it for you?" she asks.`,
  options: [
    { id: 'never', label: "Say that it doesn't need any", hint: "That's what they told you, when you were her age.",
      effects: [{ keepers: 3,
      why: "A holy fire needs nothing. That's what the priests teach." }],
      outcome: `She thinks about it all the way up the stairs. At the top she asks the porter if it's him. It isn't. Then she asks the guard, and Cook, and a man with a ladder. You can still hear her at the gate. "But somebody has to," says Tilly.` },
    { id: 'ask', label: "Let the priest answer her", hint: "He has told children about the fire for thirty years.",
      effects: [{ commons: 3, why: "The children told the whole town about it." }],
      outcome: `It's a holy fire, says the priest, and heaven feeds it. Tilly lies down on the floor and looks up into the flames from below, for a long time. "No," she says. "It isn't coming from up there." The other children lie down beside her, to see.` },
  ],
});
decision({
  id: 'omen_fur', kind: 'omen', act: [1, 2], title: "Grass as thick as fur", scene: 'farm', speaker: 'petitioner', speakerName: 'Wendel Dunnock, a farmer',
  when: S => before(S, 4) && (is(S, SPRING) || is(S, SUMMER)) && since(S, ['bless', 'thin_harvest']) > 0 && owns(S, blessed(S)),
  setup: S => ({ p: blessed(S) }),
  text: `You blessed a field in {p} with your magic fire, and it gave a great harvest. Now grass has come up there by itself, as thick as fur. Wendel Dunnock, a farmer, has brought you a piece of it on a plate.\nThe grass is beautiful. But the earth under it has turned to grey dust. It's as fine as flour, and it won't wash off his hands. He asks you what he should do.`,
  options: [
    { id: 'table', label: "Put it on your dinner table", hint: "He has carried that plate for two days.",
      effects: [{ commons: 3, why: "A farmer's plate stood on your own table." }],
      outcome: `It stands between the candles, and everybody at the table wants to stroke it. When the cheese is served, the grass is as green as ever. But the earth has run out from under it, over the white cloth and onto the floor, like sand.`,
      council: { chancellor: ["Everybody will want to touch it. I hope that it lasts until the cheese."] } },
    { id: 'dung', label: "Send him manure for the field", hint: "Thirty cartloads. It's what every farmer would do.",
      effects: [{ gold: -8 }, { unrest: -5, p: 'ctx', why: "The village saw that you had sent help." }],
      outcome: `He digs in all thirty, and asks for thirty more. He can't understand where it goes, he says. In the evening he puts it into the ground, and in the morning there is only dust again. But the grass has never looked better.`,
      council: { chancellor: ["He'll be glad of it. I don't think that thirty loads will be enough.", "Thirty loads will put it right. It has cured worse fields than this one.", "The ground ate all thirty, and was dust again by the morning."] } },
  ],
});
decision({
  id: 'omen_kitchen', kind: 'omen', act: [1, 2], title: "A dream about a kitchen", scene: 'kitchen', speaker: 'petitioner', speakerName: "Tobit, a carter",
  when: S => before(S, 4) && !chose(S, 'quiet_village'),
  text: S => `Tobit, a carter, had the red sleep, the sickness from which people don't wake up. Holy fire burned it out of him, and now he is healthy. But since then he has had the same dream every night, and he asks you if that's usual.\nHe is standing in a kitchen where he has never been in his life. Some people are laying the table for supper. ` +
    (chose(S, 'jubilee') === 'send' ? `He has counted the bowls. There are always nineteen.` : `There is always one bowl more than there are people.`),
  options: [
    { id: 'faces', label: "Ask him who the people are", hint: "He has tried to see it himself.",
      effects: [{ commons: 3,
      why: "You listened to a carter's dream for an hour." }],
      outcome: `He never sees their faces, he says. They always turn away to reach for something. But at his end of the table a chair has been pulled out, and nobody sits on it. He feels that it's rude to keep them waiting like that.` },
    { id: 'cheese', label: "Tell him to eat less cheese", hint: "That's what your nurse used to say about dreams.",
      effects: [{ keepers: 3,
      why: "The priests are glad that you didn't take such a dream seriously." }],
      outcome: `He gives up cheese, and then beer. After a month he comes back to thank you for trying. They have got as far as the bread now, he says. They are cutting it. When he wakes up, he can still smell it.` },
  ],
});
decision({
  id: 'omen_fireside', kind: 'omen', act: [1, 2], title: "What the sleepers look like", scene: 'bedroom', speaker: 'petitioner', speakerName: "Zillah Crake, a herb woman",
  when: S => before(S, 4),
  text: `Zillah Crake, who makes medicine out of herbs, asks you to send the servants out first. She has sat beside six people who had the red sleep, the sickness from which nobody wakes up. Something about them frightens her, and she has told nobody.\nTheir hands are like ice. They are dying of the cold. "But look at their faces," she whispers. "All six of them looked as if they were sitting beside a good fire."`,
  options: [
    { id: 'write', label: "Write it down", hint: "She is afraid that people will laugh at her.",
      effects: [{ honor: 2, why: "You took a herb woman seriously." }],
      outcome: `She watches you write, and her own face turns red. "Cross out my name," she says. So now it stands in the book like this: "Somebody thinks that they look as if they were sitting beside a fire."` },
    { id: 'keepers', label: "Ask what the priests think", hint: "She has asked them already.",
      effects: [{ keepers: 3,
      why: "You asked your priests first, and a herb woman second." }],
      outcome: `It's the cold getting into them, the priests told her. Then why aren't they blue, she asked, like other people who freeze? Nobody answered her. She picks up her basket. They have asked her not to come back to the shrine on a busy day.` },
  ],
});
decision({
  id: 'omen_swallows', kind: 'omen', act: [1, 2], title: "The birds left in June", scene: 'farm', speaker: 'petitioner', speakerName: "Vernon, who keeps your horses",
  when: S => before(S, 1) && is(S, SUMMER),
  text: `Vernon, who looks after your horses, is upset. For twenty years the same three pairs of swallows have nested above the stalls. Every autumn they fly south. This year they have gone already, in the middle of summer, on the warmest night of June.\nThey left their eggs behind. He has laid them out for you in a row, on the lid of a box. They are as cold as stones. He wants to know what he did wrong.`,
  options: [
    { id: 'hen', label: "Put the eggs under a hen", hint: "It's a good hen.",
      effects: [{ commons: 3,
      why: "The whole stable had put money on that hen." }],
      outcome: `She sits on them for three weeks. Then she gets up and walks away. In September all the other swallows in the land fly over your castle, thousands of them, right on time. "So only ours left too early," says Vernon.`,
      council: { warden: ["A hen will sit on anything. But those eggs have been cold for too long.", "She'll hatch them. A hen will sit on anything.", "The eggs had been as cold as stones before Vernon found them."] } },
    { id: 'where', label: "Find out where they went", hint: "You would have to write to all the harbours.",
      effects: [{ gold: -5 }, { honor: 2,
      why: "You wrote nine letters about six birds." }],
      outcome: `The answer comes from Heron's Quay, the great harbour on the coast. They are sitting on every rope, the harbour master writes, pressed close together, as if they were freezing. It's the hottest June that he can remember.`,
      council: { whisperer: ["Somebody on the coast will have seen them. Birds don't just disappear.", "Nobody will be able to tell us. One swallow looks like another.", "The harbour master had never seen a swallow shiver in June."] } },
  ],
});
decision({
  id: 'omen_pedlar', kind: 'omen', act: [1, 2], title: "He came back with a full pack", scene: 'snow', speaker: 'petitioner', speakerName: "Umfrey Tull, pins and ribbons",
  when: S => before(S, 6) && !is(S, WINTER) && !chose(S, 'quiet_village'),
  text: `Umfrey Tull sells pins and ribbons from door to door. Every year he walks up to the villages along your north road, and comes home with an empty pack. This time it's still full.\n"I can't say that they were rude," he tells you. "They were at home. I knocked at every house. They just didn't come to the door." He has sold nothing, and he asks you to forgive him the tax on his licence.`,
  options: [
    { id: 'let', label: "Forgive him the tax", hint: "It isn't much. Other pedlars may ask for the same.",
      effects: [{ gold: -8 }, { commons: 4,
      why: "He tells everybody in the market how kind you were." }],
      outcome: `He had tried the last farm twice, he tells your clerk, because the woman there still owes him for a thimble. He could see her through the window, with the thimble on her finger. She had fallen asleep over her sewing.`,
      council: { chancellor: ["It's only a few coins. I would like to know why nobody came to the door."] } },
    { id: 'again', label: "Send him up there again", hint: "It's his work. Perhaps he came at a bad time.",
      effects: [{ gold: 5 }, { commons: -2,
      why: "Now no other pedlar wants to go up there either." }],
      outcome: `By Sunday he has sold everything, but he has sold it down here in the town. It takes two brandies before he admits that he never went. He got as far as the turning. It was so quiet, he says, that he could hear the pins in his own pack.`,
      council: { whisperer: ["He won't go. I have seen how he looks at that pack.", "He'll go, and this time he'll sell it all. They had only been out in the fields.", "He had been more frightened up there than he told you."] } },
  ],
});
decision({
  id: 'omen_bank', kind: 'omen', act: [1, 2], title: "Their side is still green", scene: 'farm', speaker: 'petitioner', speakerName: "Thora Beck, who keeps cows",
  when: S => before(S, 5) && (is(S, SUMMER) || is(S, AUTUMN)) && emberSpent(S) > 0 && owns(S, 'harrowdale') && !!status(S, 'hollin') && status(S, 'hollin') !== 'war',
  setup: () => ({ p: 'harrowdale' }),
  text: `A small stream runs between {p}, your farming valley, and the land of the forest people. You could step over it. This summer the grass on your side has turned brown. On their side it's green, all along the stream, as if somebody had drawn a line.\nThora Beck's cows have noticed. Every morning they step over the stream to eat. The forest people keep sending them home, very politely. What should she do with them, she asks you.`,
  options: [
    { id: 'fence', label: "Build a fence along the stream", hint: "The cows stay on your side, with the brown grass.",
      effects: [{ mat: -6 }, { lords: 2, why: "They like a border that you can see." }],
      outcome: `The cows stand along the fence in a row, with their heads through it. A month later there is a strip on the far side that is eaten down to the ground. It's exactly as wide as a cow can stretch her neck.`,
      council: { chancellor: ["It will keep the cows at home. It won't keep their heads at home.", "That will settle it. A cow forgets about grass when there is a fence in front of it.", "A cow has a longer neck than anybody had thought."] } },
    { id: 'rent', label: "Rent grass from the forest people", hint: "You pay for what is still green over there.",
      effects: [{ gold: -10 }, { rel: 6, house: 'hollin', why: "You asked before the cows did." }],
      outcome: `Thane Rowan's man takes the money, and doesn't count it. Then he walks along your side with his hand flat above the ground, as if it were a sick animal. He asks Thora what she has done to the ground. "Nothing," she says. He nods.`,
      council: { whisperer: ["They'll take it. And they'll want to see what is wrong with our side.", "They'll refuse. The forest people don't sell anything that grows.", "Their man cared more about your brown grass than about the money."] } },
  ],
});
decision({
  id: 'omen_stove', kind: 'omen', act: [1, 2], title: "The soldier who was cold", scene: 'hall', speaker: 'petitioner', speakerName: "The captain of your guard",
  when: S => before(S, 5) && is(S, SUMMER),
  text: `One of your guards, a young man called Wat, has asked his captain if he may sit closer to the stove. It's the hottest day of the year. The dogs are lying in the cellar, and the guards are allowed to take off their helmets.\n"It isn't lit, Wat," said the captain. "Could somebody light it?" asked Wat. The others laughed. The captain didn't. He wants to know what to do with the boy.`,
  options: [
    { id: 'light', label: "Light the stove for him", hint: "In the middle of summer, in a room full of soldiers.",
      effects: [{ mat: -5 }, { commons: 3,
      why: "You lit a stove in summer, for one soldier whom nobody knew." }],
      outcome: `The others think that it's for a bet, and put money on how long he can stand it. He sits there all day, right against the hot tiles, while the others sweat. In the evening he is fast asleep. What healthy red cheeks he has, says the captain.`,
      council: { marshal: ["It will do him good for an hour. But I don't like the look of him.", "He'll jump up after ten minutes, and they'll all have a good laugh.", "It wasn't a joke. Wat was really cold."] } },
    { id: 'sun', label: "Let him stand guard in the sun", hint: "On the south wall, where the stones are hot. It costs nothing.",
      effects: [{ dread: 2,
      why: "Nobody tells the captain any more that he is cold." }],
      outcome: `When they come to take his place, he is asleep on his feet, with cheeks as red as apples. He should have worn a hat, says the captain. They carry him home to his mother, who is a widow with six children, and tell her to let him sleep.`,
      council: { marshal: ["He'll be as warm up there as a man can be. He still won't be well.", "An hour in the sun, and he'll be asking for cold water.", "It was the hottest place in the whole castle, and he was still cold."] } },
  ],
});
decision({
  id: 'omen_frost', kind: 'omen', act: [1, 2], title: "Ice on the windows in May", scene: 'shrine', speaker: 'petitioner', speakerName: "Ulla, a priest at Candle Ford",
  when: S => before(S, 4) && is(S, SPRING),
  text: `There is ice on the windows of the shrine at Candle Ford, one of your villages. It's on the inside, and it's May. The holy lamp is burning in there, and so are sixty candles.\nUlla, the priest there, thinks that it's a blessing. The ice looks like ferns and feathers. People come from the whole valley to see it, and each of them pays her a penny. You ought to come too, she says.`,
  options: [
    { id: 'see', label: "Go and see it", hint: "Half the valley has been there.",
      effects: [{ keepers: 4,
      why: "You came to their shrine, and paid your penny like everybody else." }, { gold: -5 }],
      outcome: `It's the loveliest thing. There are ferns, and feathers, and something like a staircase. A boy has melted a hole in the ice with a warm penny, to look out. While you stand there, the ferns grow back from the edges, until the hole has closed.`,
      council: { warden: ["She'll be very proud. I have never seen ice beside a holy lamp before."] } },
    { id: 'door', label: "Tell her to open the door", hint: "The ice will melt, and nobody will pay her any more pennies.",
      effects: [{ commons: 3 }, { keepers: -2, why: "You had their miracle melted." }],
      outcome: `The warm air comes in, and everybody inside turns to face it, in the shawls that they had been lent. Afterwards they stand in the grass and rub their hands. She really ought to have those windows looked at, they say to each other.`,
      council: { whisperer: ["They'll be glad of the warm air. She'll be sorry about her pennies.", "They'll be angry. They have paid to see that ice.", "They had been freezing in there for an hour, and nobody had liked to say so."] } },
  ],
});
decision({
  id: 'omen_cup', kind: 'omen', act: [1, 2], title: "Her cold hands", scene: 'bedroom', speaker: 'warden',
  when: S => before(S, 3) && who(S, 'warden') === 'thessaly' && emberSpent(S) > 0,
  text: `Mother Thessaly, who tends your magic fire, has climbed all the way up to your room to bring you something hot to drink. She has been sitting beside the fire since noon. Her hair still smells of it.\nBut when your fingers touch hers under the cup, they are as cold as ice. "Drink," she says, "while it's warm."`,
  options: [
    { id: 'hand', label: "Hold her hand", hint: "She doesn't like anybody to notice.",
      effects: [{ loyalty: 4, seat: 'warden' }],
      outcome: `"Get on with you," she says, but she doesn't pull her hand away. It has been like this for forty years, she tells you, since her first winter beside the fire. You would think that it should be the other way around.` },
    { id: 'drink', label: "Drink it", hint: "She won't leave until you do.",
      effects: [{ keepers: 3,
      why: "She tells the other priests that you do as you're told." }],
      outcome: `It's hot cider. She watches you until the cup is empty, with her arms crossed and both hands hidden under them. You ask her if she doesn't want some too. "You need it more," says Thessaly, and takes the cup back down all those stairs.` },
  ],
});

// ======================================================================================== after a wonder
decision({
  id: 'after_bless', kind: 'story', outside: true, act: [1, 2], title: "The empty side at the wedding", scene: 'green', speaker: 'petitioner', speakerName: 'Una, the bride', order: 60, aside: true,
  trigger: S => !revealed(S) && is(S, AUTUMN) && since(S, ['bless', 'thin_harvest']) >= 3 && owns(S, blessed(S)),
  setup: S => ({ p: blessed(S) }),
  text: `You are a guest at a wedding in {p}, beside the field that you once blessed with your magic fire. The bride's family had a wonderful harvest that year. They fill seven long benches.\nThe groom comes from the other side of the hill. He has one bench, with only an old aunt on it. All the others have sent word that they're too tired to come. "It looks so bad," says Una, the bride. Could you do something?`,
  options: [
    { id: 'sit', label: "Sit on the groom's side", hint: "The bride's father has kept you the best chair.",
      effects: [{ commons: 5,
      why: "Both families tell everybody where you sat." }, { lords: -3, why: "They had come to sit beside you." }],
      outcome: `It's a long bench. When people look, you slide along it a little, so that it seems fuller. The aunt tells you about their year. They had hardly any harvest, and the evenings got so cold, for August. She hopes that she isn't keeping you from your friends.`,
      council: { chancellor: ["The groom will never forget it. Your lords will wonder who that aunt is.", "The bride's father will be so insulted that there will be no wedding.", "The bride had asked you for help. Her father does whatever she wants."] } },
    { id: 'guard', label: "Put your guards on the bench", hint: "They have clean collars. They can say that they're cousins.",
      effects: [{ dread: -3,
      why: "It's hard to be afraid of a guard who cries at weddings." }, { commons: 3, why: "The groom had forty cousins after all." }],
      advocate: 'whisperer', outcome: `By the evening your sergeant is an uncle, and has cried twice. He gives a speech about the groom as a little boy. The aunt asks him to say it once more, slowly, so that she can tell it to the others at home, when they wake up.`,
      council: { whisperer: ["They'll be good at it. After the third beer they'll believe it themselves.", "The aunt will see through it at once, and go home.", "The aunt was so glad to have somebody beside her that she asked no questions."] } },
    { id: 'cart', label: "Send a cart for his family", hint: "It's only over the hill.",
      effects: [{ gold: -12, scale: true }, { commons: 4, why: "You sent your own cart for them." }],
      outcome: `The cart is back before the cheese, and nobody is on it but the driver. The door was open, he says, and the fire was burning. They had all gone to bed, at three in the afternoon. He has left their cake on the table, with a plate over it.`,
      council: { whisperer: ["If they're too tired for a wedding, I don't think that a cart will help.", "He'll bring all of them. They only had nobody to drive them.", "It wasn't the road that kept them at home. They were too tired to get up."] } },
  ],
});
decision({
  id: 'after_mend', kind: 'story', act: [1, 2], title: "The string in the picture", scene: 'hall', speaker: 'petitioner', speakerName: "Vita, six years old", order: 60, aside: true,
  trigger: S => !revealed(S) && since(S, ['mend']) >= 3,
  text: `Vita is the little girl whom you healed with your magic fire, when she was very sick. To thank you, she has drawn a picture of it. That is her, she explains, in the bed, with a big smile.\nIn the picture a piece of string is tied around her. It goes across the floor, out under the door, and over the edge of the paper. You ask her what is at the other end. "The paper stopped," says Vita.`,
  options: [
    { id: 'more', label: "Give her more paper", hint: "She would like to finish it.",
      effects: [{ gold: -6 }, { commons: 4, why: "Her whole street comes to look at it." }],
      outcome: `She draws until the evening. The string goes along your whole corridor, sheet after sheet, over a hill and a river, and in at another door. There is a bed there too, with somebody in it. "That's the other one," says Vita, and gives it red cheeks.` },
    { id: 'hang', label: "Hang the picture in your hall", hint: "Between two paintings of your grandfather's battles.",
      effects: [{ keepers: 4,
      why: "It shows one of their miracles, they say." }, { lords: -2,
      why: "One of the battles had to be taken down." }],
      outcome: `Everybody thinks that it's a kite. A priest bends down to Vita, and asks her which way the string is pulling. "This way," she says, and shows him with both hands, as if she were pulling a bucket out of a well. She is pulling toward the bed.` },
  ],
});
decision({
  id: 'after_forge', kind: 'story', act: [1, 2], title: "The sword that is always warm", scene: 'camp', speaker: 'petitioner', speakerName: "Sergeant Yarrow, of your army", order: 60, aside: true,
  trigger: S => !revealed(S) && since(S, ['forge']) >= 3,
  text: `Your soldiers have new swords, from the forges that you lit with your magic fire. These swords don't rust, and they're always warm. The men draw lots to decide who may take one to bed.\nSergeant Yarrow let his grandmother hold his. She is blind. She closed her hand around the handle, and felt along it with her thumb. "Who is this?" she asked. Since then he doesn't like to touch it. What should he do, he asks you.`,
  options: [
    { id: 'lots', label: "Let the men go on using it", hint: "It's a good sword, and the nights are cold.",
      effects: [{ manpower: 1,
      why: "Young men sign up because they have heard of the warm swords." }, { commons: 3,
      why: "Everybody has a son who sleeps in a cold tent." }],
      outcome: `His grandmother asks if she may hold it once more before she goes home. She pats it. "You must want to get back to your mother," she tells it. They explain to her again that it's a sword, a little louder this time. She is very old.`,
      council: { marshal: ["The men will be glad. I wouldn't let that old woman near it again."] } },
    { id: 'corner', label: "Send it to your coldest soldier", hint: "To Lastlight, your fort in the north, where men lose their fingers.",
      effects: [{ honor: 3,
      why: "You gave the best sword to the man with the coldest hands." }, { unrest: -5, p: 'lastlight', if: S => owns(S, 'lastlight') }],
      advocate: 'marshal', outcome: `The soldier who gets it writes that it's a great comfort to him. It feels as if he had a child by the hand, he writes, the way you do when you cross a busy road. He keeps looking down, to see if it's all right.`,
      council: { marshal: ["It will save somebody's fingers up there. They'll be grateful.", "It's only iron. After one night up there it will be like ice.", "It didn't get cold, not even on that wall."] } },
    { id: 'treasury', label: "Lock it up with your treasures", hint: "Nobody has to sleep beside it any more.",
      effects: [{ lords: 4 }, { commons: -2,
      why: "The soldiers had been glad of it on cold nights." }],
      outcome: `It hangs between two fine old swords that belonged to your great-grandfather. Your lords like to touch it. The boy who polishes the treasures never has to clean that one. But the two beside it rust, he says. They rust in a single night.`,
      council: { chancellor: ["Your lords will like to show it to their guests. The soldiers will miss it."] } },
  ],
});
decision({
  id: 'after_calm', kind: 'story', act: [1, 2], title: "A village without dogs", scene: 'harbour', speaker: 'petitioner', speakerName: "Yestin, who rows the ferry", order: 60, aside: true,
  trigger: S => !revealed(S) && since(S, ['calm']) >= 3,
  text: `You used your magic fire to calm the whole land, and now it's very quiet. Neighbours don't argue any more. Yestin, who rows people across the river, can't stand it. The village on the other bank used to shout for him day and night.\nMost of all he misses their dogs. He hasn't heard one for weeks, and nobody wants to cross. "What have they done with the dogs?" asks Yestin. He sits beside his boat and earns nothing.`,
  options: [
    { id: 'over', label: "Send him over to ask", hint: "He didn't want to go on his own account.",
      effects: [{ gold: -5 }, { commons: 3,
      why: "The whole harbour had been wondering about that village." }],
      outcome: `He's back in an hour. They were all in bed, somebody told him through a door. It was two in the afternoon. There is a dog in his boat. It was sitting on the landing by itself, he says, and it got in.`,
      council: { whisperer: ["He'll find that they're at home. I doubt that they'll open the door.", "He'll come back with a boat full of people, and we'll have our noise again.", "They hadn't the strength to come to the door, let alone to make a noise."] } },
    { id: 'pay', label: "Pay him what he has lost", hint: "He would rather have somebody to row.",
      effects: [{ gold: -14, scale: true }, { commons: 5,
      why: "A ferryman with no work was paid like one who has it." }],
      outcome: `He takes the money, and sits in his boat until dark all the same. Now it's he who shouts. "Over!" he calls across the water, and waits. You can hear him from your bed. "Over!" Nobody answers. Then you can only hear the river.`,
      council: { chancellor: ["He'll take the money, {grace}. But it isn't money that he misses.", "He'll take it, and go home, and be happy with his feet up.", "He sat in his boat all the same, and shouted for somebody to row."] } },
    { id: 'row', label: "Have a good quarrel with him", hint: "It would be the first in weeks. Everybody would hear you.",
      effects: [{ dread: -3, why: "You let a ferryman shout at you." }, { lords: -2,
      why: "A ruler doesn't stand on a harbour and shout." }, { commons: 4 }],
      outcome: `You tell him that his prices are a scandal. He goes purple, and shouts back. He hasn't enjoyed himself so much for months. All along the harbour people come out on their steps to listen. They smile, and then they go in again, and shut their doors.`,
      council: { warden: ["It will do him good, and you too. You have both been so polite lately."] } },
  ],
});
decision({
  id: 'after_farsight', kind: 'story', act: [1, 2], title: "The man with the empty cage", scene: 'dawn', speaker: 'petitioner', speakerName: "Theobald, who sells birds", order: 60, aside: true,
  trigger: S => !revealed(S) && since(S, ['farsight']) >= 3,
  text: `When you used your magic fire to see far away, you saw a stranger in the corner of the picture. He was a man on a wet road, with a birdcage. Now he is standing in your yard.\nTheobald sells songbirds, he says, and he had the best one in the North. She was singing inside his shirt, on that very road, when she stopped in the middle of a note. Now he wants to sell the cage.`,
  options: [
    { id: 'buy', label: "Buy the cage", hint: "It's a good cage. He needs the money.",
      effects: [{ gold: -8 }, { commons: 3,
      why: "He had asked at every other house in the street." }],
      outcome: `He hangs it up for you himself. He shows you how the door works, and where to put the water. "You must keep them away from cold air," he says. "But I don't know. I had her inside my shirt. She was warm, and then she wasn't."`,
      council: { chancellor: ["He'll be glad of the money. I don't think that it's the cage he came about."] } },
    { id: 'tell', label: "Tell him that you saw him", hint: "He'll ask you about the bird.",
      effects: [{ honor: -2, why: "It wasn't true, and you know it." }, { keepers: 4,
      why: "He tells everybody that the holy fire had been watching over him." }],
      outcome: `"Did you see her?" asks Theobald. "Was she singing?" You only had a moment. You remember the road, and the rain, and the cage. You can't remember a bird in it. Yes, you tell him. She was singing. He thanks you, and holds your hand for a long time.`,
      council: { warden: ["He'll want to know about his bird, child. Think about what you'll say."] } },
    { id: 'another', label: "Find him another bird", hint: "Your falconer has a young one, and doesn't like to give it away.",
      effects: [{ gold: -5 }, { honor: 3,
      why: "He came to sell you something, and you gave him something." }],
      outcome: `The new bird is young, and only knows half a song. He sits down with her and whistles the rest. The short way out goes past the stairs to your magic fire. He takes her the long way round, through the rain. She goes quiet near that door, he says.`,
      council: { whisperer: ["He'll take it. He hasn't once looked at the cage that he wants to sell.", "He'll say no. One bird isn't like another, for a man like him.", "He had wanted something to carry in that cage again."] } },
  ],
});

// ======================================================================================== the turning year
// Each comes round again. ctx.v says which year it is, so that the answers go with the text.
const valley = S => ({ p: owns(S, 'harrowdale') ? 'harrowdale' : 'cinderfell' });
decision({
  id: 'spring_levy', kind: 'petition', act: [1, 2], once: false, cooldown: 8, weight: 0.6, title: "Thirty men for your army", scene: 'green', speaker: 'petitioner', speakerName: "The mayor of the valley",
  when: S => is(S, SPRING) && S.t >= 4,
  setup: S => ({ ...valley(S), v: chose(S, 'spring_levy') === 'take' && !flag(S, 'levy_proud') ? 'proud' : war(S) ? 'war' : chose(S, 'spring_levy') ? 'limp' : 'first' }),
  text: (S, c) => ({
    first: `Every spring the valley of {p} owes you thirty men for your army. The mayor there chooses them. {marshal}, your marshal, has walked along the line twice. One of them steals washing. One never stops singing. Three are brothers who hit each other.\n"They're the best we have," says the mayor, and he is already climbing onto his horse. You can take them, or ask for good men, who are needed on the farms just now.`,
    war: `You are at war, so the valley of {p} owes you sixty men this spring, and not thirty. Here they are. In the front row stand thirty thieves and drunks whom nobody at home would miss. Behind them stand thirty farmers, with mud up to their knees.\nThe seed isn't in the ground yet. "Take the front row," the mayor of the valley whispers to you. "I beg you." Your army needs men, and next winter it will need bread.`,
    limp: `The valley of {p} owes you thirty men for your army every spring. This year its mayor was ready for you. Twelve of them walk with a limp, six are deaf, and one went blind after breakfast.\n{marshal}, your marshal, drops a coin on the stones. Thirty heads turn. "It's a miracle!" says the mayor. They don't want to go, because the seed isn't in the ground yet.`,
    proud: `Last time the valley of {p} sent you the worst thirty men it had. You sent them home as good soldiers, and one of them could even read. Everybody there noticed.\nSo this year the thirty are volunteers. They're the eldest sons, in clean shirts, and the mayor's own boy stands in front. The mayor is trying not to cry. He asks you who is going to work in the fields now.`,
  })[c.v],
  options: [
    { id: 'take', label: (S, c) => ({ first: "Take them as they are", war: "Take only the front row", limp: "Take them, limp and all", proud: "Take the eldest sons" })[c.v], hint: (S, c) => ({ first: "One is a thief, and one has a nice voice.", war: "He keeps his farmers.", limp: "You could put them in the back row.", proud: "They have all said goodbye already." })[c.v],
      effects: [{ manpower: 2 }, { commons: 4, if: (S, c) => c.v !== 'proud' }, { grain: -12, scale: true, if: (S, c) => c.v === 'proud' }],
      hidden: [{ later: 'levy_home', in: 4, if: (S, c) => (c.v === 'first' || c.v === 'war') && !seen(S, 'levy_home') }, { flag: 'levy_proud', if: (S, c) => c.v === 'proud' }],
      outcome: (S, c) => ({
      first: `The singer is put on the night watch. He only knows one song. By June, {marshal} reports, not one soldier of that company falls asleep on duty any more. And the valley is very glad to have some peace at last.`,
      war: `On the march they're useless. Then, on the third night, the man who steals washing comes back to camp with sixteen horses. They belong to the enemy. He had only gone over to have a look, he says. At home the farmers get their seed into the ground.`,
      limp: `{marshal} waits a week. Then he shouts through the door at three in the morning that the inn is on fire, and the beer is free. The blind man is out first, and one of the deaf ones is right behind him. The valley laughs about it all summer.`,
      proud: `They go off singing, and their mothers walk beside them as far as the river. In autumn you ride through {p}. Women are working in all the fields, but they couldn't get everything in. They're quick. They don't wave.`,
    })[c.v],
      council: (S, c) => ({ marshal: c.v === 'proud' ? ["They'll make fine soldiers, {grace}. We'll hear about it from every mother in the valley."] : ["Give me a year, and nobody will know them again, {grace}."] }) },
    { id: 'choose', label: (S, c) => (c.v === 'war' ? "Take both rows" : c.v === 'proud' ? "Ask for the bad ones again" : "Send them back for better men"), hint: (S, c) => (c.v === 'proud' ? "They made good soldiers, the last time." : "Good men, in the very week when the seed goes into the ground."),
      effects: [{ manpower: 3, if: (S, c) => c.v !== 'proud' }, { grain: -12, scale: true, if: (S, c) => c.v !== 'proud' }, { commons: -5, if: (S, c) => c.v !== 'proud', why: "They had to go in the very week when the seed goes into the ground." }, { manpower: 1, if: (S, c) => c.v === 'proud' }, { commons: 3, if: (S, c) => c.v === 'proud', why: "Their eldest sons may stay at home." }],
      advocate: 'marshal', outcome: (S, c) => (c.v === 'proud' ? `He takes the thirty sons home. A week later he comes back with thirty others, who are dirty and smell of beer. He had none left of his own, he says. He has had to borrow them from the next valley.`
      : `They come with the seed still in their pockets, and turn their pockets out under the windows of the barracks. In May a fine green row of barley grows there. It's the best barley that {p} has this year.`),
      council: (S, c) => ({ marshal: c.v === 'proud' ? ["I'll be glad of them. I can do more with a thief than with somebody's favourite son."] : ["You'll get good men. And they'll look out of the window at every drop of rain.", "They'll be proud to come. Any farmer would rather march than dig.", "They had their pockets full of seed, and nobody at home to plant it."] }) },
    { id: 'reeve', label: "Take the mayor himself", hint: "He is healthy, and he can count to thirty.",
      effects: [{ manpower: 1 }, { commons: 6,
      why: "For once, the one who chooses had to go himself." }, { lords: -5,
      why: "If a mayor can be taken, so can a lord." }],
      outcome: (S, c) => (c.v === 'proud' ? `He had already packed his bag. He marches in the front row beside his boy, and he's worse than him at everything. In the evening they can be seen sharing a blanket.`
      : `He writes home that there has been a mistake. But {p} has a new mayor by then. They voted for her before his horse was over the hill. It's his wife.`),
      council: (S, c) => ({ whisperer: c.v === 'proud' ? ["He'll go, and he'll thank you. Look at how he looks at that boy."] : ["The valley will manage without him, {grace}. I think that it will enjoy it.", "The valley will beg you to send him back. Nobody else there can write.", "His wife can write. She had been doing his letters for years."] }) },
    { id: 'none', label: "Let them stay at home this year", hint: "You get more grain and fewer soldiers. Other valleys will ask for the same.", agenda: 'dravane',
      effects: [{ grain: 14, scale: true }, { commons: 3 }, { manpower: -1 }, { lords: -3,
      why: "They had to send their own men, as always." }],
      advice: { marshal: 'A fed valley is worth more to you than thirty spears, {grace}. Leave them the men.' },
      outcome: `They plant barley right up to the hedges. A gentleman from the south is staying at the inn beside your gate. He says good night to everybody, very politely. Then he counts the lit windows of your barracks, and writes the number down.`,
      council: { marshal: ["We'll have full barns. And somebody in the south will count how few we are.", "Full barns are worth more than thirty spears, {grace}. Nobody will notice that they're missing.", "Anybody who stays at the inn can see how many of your barracks are dark."] } },
  ],
});
decision({
  id: 'levy_home', kind: 'chain', title: "They get up at five", scene: 'village', speaker: 'petitioner', speakerName: "The mayor of the valley",
  text: `Last year the valley of {p} sent you the worst thirty men it had. Your army made good soldiers of them. Now they're home again, and the mayor asks you to take them back.\nThey get everybody up at five. They have taught the geese to march. The one who used to steal washing now catches thieves, and he has searched the mayor's shed. "It took me twenty years to fill that shed," says the mayor.`,
  options: [
    { id: 'reeve', label: "Make the thief the new mayor", hint: "He knows where everything in the valley goes.",
      effects: [{ commons: 7,
      why: "He has found everybody's missing things in that shed." }, { lords: -6,
      why: "A man who stole washing now collects their rents." }],
      advocate: 'chancellor', advice: { chancellor: 'I\'ve read that valley\'s accounts. A thief would be a step toward the truth.' },
      outcome: `The old mayor has to give him the tax book. The thief reads it from the back, where the true numbers are. That year {p} pays everything that it owes, for the first time ever. With the money come your silver spoons, which he took while he was your soldier.`,
      council: { chancellor: ["I have read that valley's tax book. A thief will be a step toward the truth.", "He'll steal the taxes, and the book too, and we'll never see him again.", "He is done with stealing. It is much more fun, he says, to catch the others at it."] } },
    { id: 'keep', label: "Take all thirty back", hint: "You have to pay them. One of them is the singer.",
      effects: [{ manpower: 3 }, { gold: -20, scale: true }],
      outcome: `They start to march before anybody has given an order. At the gate the singer begins his one song. All the soldiers in the barracks come to the windows and join in. Everybody gets the third line wrong, all together, exactly as he does.`,
      council: { marshal: ["They'll be worth every coin. And the barracks will be singing by the evening.", "They'll have forgotten it all. A year at home makes any soldier soft.", "They had got up at five every day, only for fun."] } },
    { id: 'stay', label: "Leave them where they are", hint: "Everybody there gets more work done, and hates it.",
      effects: [{ grain: 14, scale: true }, { unrest: 7, p: 'ctx',
      why: "Nobody there has slept until six since spring." }],
      outcome: `By autumn the whole of {p} gets up at five, because nobody can sleep through it. You can cut a lot of barley before breakfast. Nobody can bear those thirty men. People have written to ask what it would cost if you took them back.`,
      council: { chancellor: ["There'll be more grain than ever, {grace}, and a great many angry letters.", "They'll get used to it. In a month they'll all be sleeping until eight again.", "You can hear thirty men marching at five through any wall."] } },
  ],
});
decision({
  id: 'midsummer_fair', kind: 'petition', act: [1, 2], once: false, cooldown: 8, weight: 0.6, title: "The best place at the fair", scene: 'market', speaker: 'petitioner', speakerName: "The man who runs the fair",
  when: S => is(S, SUMMER) && S.t >= 1,
  setup: S => ({ v: war(S) ? 'war' : chose(S, 'midsummer_fair') === 'wrestle' ? 'again' : chose(S, 'midsummer_fair') === 'lots' ? 'lots' : 'first' }),
  text: (S, c) => ({
    first: `Every year, before the midsummer fair, the traders wrestle for the best place, beside the well. The last one on her feet gets it. For seven years that has been Vida Ott, who sells pickled eggs. She is as wide as a door.\nNow the other traders have come to you with the man who runs the fair. Nobody can sell a cake beside a pickled egg, they say, because of the smell. They want you to change the rule.`,
    lots: `Last time you let luck decide who gets the best place at the midsummer fair, beside the well. This year luck has given it to a woman who makes coffins. She has brought some to show.\nThe men who sell pies beside her have taken off their hats, and sell nothing. Vida Ott, who sells pickled eggs, used to win that place by wrestling. She is already rolling up her sleeves. What now, asks the man who runs the fair.`,
    again: `Last time you wrestled with Vida Ott at the midsummer fair, and lost. She sells pickled eggs, and she has the best place again, beside the well. She has painted a sign, "Here lay the crown", and drawn your shape on the ground in chalk.\nPeople stand in a long line to lie down in it, and then they buy an egg. Nobody visits the other traders. They want you to do something about it.`,
    war: `Even in this year of war there is a midsummer fair, and the traders wrestle for the best place, beside the well. All the young men are away in the army, so only women are fighting for it.\nThey began at ten. Now it's past noon, and two are left. One is Vida Ott, who sells pickled eggs. The other sells cakes for the priests, and bites. The man who runs the fair begs you to end it.`,
  })[c.v],
  options: [
    { id: 'lots', label: "Let luck decide who gets it", hint: (S, c) => (c.v === 'lots' ? "You could draw a new name." : "Everybody pays to put a name in the hat. Nobody wrestles."),
      effects: [{ commons: -3,
      why: "They had been looking forward to the wrestling all year." }, { gold: 22, scale: true }, { honor: 3, why: "Nobody can say that you took sides." }],
      outcome: `The winner is a boy of ten, who put his name in for a joke. He has nothing to sell. So he sells the place itself, for half an hour at a time, to one trader after another. He goes home with more money than he can carry.`,
      council: { chancellor: ["It will bring in good money. But they'll be sorry that there's nothing to watch.", "They'll be delighted. A name in a hat is fair to everybody, and nobody gets hurt.", "The wrestling was what most people had come to see."] } },
    { id: 'wrestle', label: "Wrestle with Vida Ott yourself", hint: "She is taking off her rings already.",
      effects: [{ commons: 7,
      why: "Everybody saw you go down, and everybody saw you laugh." }, { dread: -4, why: "An egg seller sat on you." }, { lords: -4,
      why: "They don't like to see a crown lying in the dust." }],
      advocate: 'marshal', outcome: `It's over in less time than it takes to tell. When they have sat you up again, Vida Ott gives you one of her eggs. It's the best thing that you have ever eaten. You eat two more. For days people ask you, very politely, to sit beside the window.`,
      council: { marshal: ["Go for the knees, {grace}. No, don't. You'll lose, and they'll love you for it.", "You're quicker than she is. She'll be on her back before she knows it.", "She has thrown every trader in the land, for seven years."] } },
    { id: 'hers', label: "Let Vida Ott have the place", hint: (S, c) => (c.v === 'war' ? "You would end the fight now. Her neighbours will sell less." : "She wins fairly. Her neighbours will sell less, and pay you less."),
      effects: [{ honor: 3,
      why: "You kept to an old rule, even though it smells." }, { commons: 3, why: "For seven years she has won that place, and everybody had seen it." }, { gold: -10, scale: true }],
      outcome: (S, c) => (c.v === 'again' ? `By evening nine hundred people have lain down where you fell, and Vida Ott has sold every egg. At last the other traders lie down as well. A cheese seller from over the hill lies down three times, to be near her. By autumn they are engaged.`
      : `By three o'clock nobody is standing within twenty steps of her, except for a man from over the hill, who sells cheese. He has moved his table closer. After a while you don't notice the smell, he says. By autumn they are engaged.`),
      council: (S, c) => ({ chancellor: ["The others will pack up early, and they'll pay us less for it.", "They'll all do better. People who come for an egg will stay for a cake.", c.v === 'again' ? "People had come to lie where you fell. Nobody had come for a cake." : "Nobody wants to eat a cake that tastes of rotten eggs."] }) },
    { id: 'sell', label: "Sell the place to Merrow's man", hint: "He works for Lady Merrow, the richest woman on the coast.", agenda: 'merrow',
      effects: [{ gold: 45, scale: true }, { commons: -5 }, { rel: 4, house: 'merrow',
      why: "Her man has never had such an easy day." }],
      advice: { chancellor: 'He has money, {grace}, and no smell. I have waited years for such a tenant.' },
      outcome: `He puts up a fine white tent over the well. Then he sells people their own water, in a glass, with a green leaf in it. It's a hot day, and it's the only well. They pay.`,
      council: { chancellor: ["He'll find a way to sell them something that they had for nothing.", "He has money, {grace}, and he doesn't smell. I think that everybody will be happy with him.", "He sold people the water from their own well."] } },
  ],
});
// the crust comes back once for each of them: whoever had it the last time has nothing new to bring
const crust = who => ({ later: 'loaf_crust', in: 2, if: (S, c) => c.had !== who });
decision({
  id: 'harvest_home', kind: 'petition', act: [1, 2], once: false, cooldown: 8, weight: 0.6, title: "The first loaf of the harvest", scene: 'feast', speaker: 'none',
  when: S => is(S, AUTUMN) && S.t >= 2,
  setup: S => ({ v: S.res.grain <= 15 ? 'thin' : chose(S, 'harvest_home') ? 'again' : 'first', had: seen(S, 'loaf_crust') ? chose(S, 'harvest_home') : null }),
  text: (S, c) => ({
    first: `When the harvest is in, you share the first loaf of bread with one other person, in front of the whole hall. It's an honour to be chosen, and three people are hoping.\nLord Denholm, who sends you ninety soldiers, has moved his chair closer. Walt Sturdy cut more barley than any two men, and can't straighten his back. Old Tess, who lives on what falls off the carts, is standing by the door. She can smell it from there.`,
    again: `Once more the harvest is in, and you share the first loaf of bread with one person of your choice. By now everybody knows that the crust protects its owner from the law.\nLord Denholm, who sends you ninety soldiers, has brought his own butter. Walt Sturdy, your best farm worker, has had a bath. Old Tess, the poorest woman here, is standing by the door, as always. Two of these three have to go before the judge on Monday.`,
    thin: `The harvest was bad, and the first loaf is mostly made of beans. By custom you share it, in front of the whole hall, with one person whom you want to honour.\nLord Denholm, who sends you ninety soldiers, says that he has eaten. Walt Sturdy, who cut the little that there was, says that he couldn't. Old Tess, who lives on what falls off the carts, says nothing. She is counting the people between her and the table.`,
  })[c.v],
  options: [
    { id: 'lord', label: "Share it with Lord Denholm", hint: "He sends you ninety soldiers, and complains about it.",
      effects: [{ lords: 7,
      why: "You chose one of them, in front of everybody." }, { commons: -4,
      why: "It was their bread, and he wasn't even hungry." }], hidden: [crust('lord')],
      advocate: 'chancellor', outcome: `He takes two bites, because everybody is watching. Then he sends the crust to his steward, with a note, and the steward locks it in a box. By the door, old Tess puts on her shawl and goes home.`,
      council: { chancellor: ["He and his friends will be pleased. The people by the door will see how little he eats.", "He'll be so ashamed in front of those hungry people that he'll feed the whole hall.", "He only took two bites. He wanted to be seen, and not to be fed."] } },
    { id: 'reaper', label: "Share it with Walt Sturdy", hint: "Your lords would have to clap for a farm worker.",
      effects: [{ commons: 7, why: "The one who cut it got to eat it." }, { lords: -5, why: "You made them clap for a farm worker." }], hidden: [crust('reaper')],
      advocate: 'marshal', outcome: `It's so quiet in the hall that you can hear him chew. When he gets to the crust, he thinks for a moment, and puts it inside his shirt. He wants to show it to the barley, he says. His wife pulls him back to his seat by the ear.`,
      council: { marshal: ["Every man who has ever cut barley will walk taller tomorrow. Your lords will look at the ceiling.", "The lords will clap the loudest. They all know who fills their barns.", "They would rather have been asked themselves."] } },
    { id: 'tess', label: "Take it to old Tess", hint: "You would have to walk the whole length of the hall.",
      effects: [{ honor: 5,
      why: "You walked the whole hall, to the hungriest person in it." }, { commons: 3, why: "Everybody had seen her by the door." }, { lords: -3, why: "You turned your back on them to do it." }], hidden: [crust('tess')],
      outcome: `She has eaten the soft part before you have let go of your half. She puts the crust away in her skirt, for later. Then she looks at your half. You give her that too.`,
      council: { chancellor: ["She'll be too hungry to thank you, and the lords will be too shocked to eat."] } },
  ],
});
const HOLDER = { lord: 'Lord Denholm', reaper: 'Walt Sturdy', tess: 'Tess' };
const holder = c => HOLDER[c.k] || HOLDER.reaper;
decision({
  id: 'loaf_crust', kind: 'chain', title: (S, c) => (c.had ? "The crust and the law, again" : "The crust and the law"), scene: 'council', speaker: 'chancellor',
  text: (S, c) => `By an old law, whoever shares the first loaf of the harvest with you is safe until the next one. Nobody may punish that person, whatever happens. ${c.had ? `You had wanted to change that law.` : `Nobody had used it for a hundred years.`}\n` + (c.k === 'lord'
    ? `Lord Denholm shared it with you. Now he has moved his fence, and taken a poor widow's best field. She wants justice. He has brought you the crust in a box, and smiles.`
    : c.k === 'tess' ? `Old Tess shared it with you. Now she has shot five of Lord Garrick's deer, because she was hungry, and he wants her in jail. She has brought you the crust, and a leg of deer as well.`
      : `Walt Sturdy shared it with you. Now he has broken the jaw of Lord Garrick's steward, who had taken a neighbour's only cow. Lord Garrick wants him in jail. Walt puts the crust on your table.`),
  options: [
    { id: 'law', label: "Keep to the old law", hint: "Nobody is punished until the next harvest.",
      effects: [{ honor: 6 }, { lords: -4, if: (S, c) => c.k !== 'lord', why: "A lord was wronged, and he has to wait for a year." }, { commons: 4, if: (S, c) => c.k !== 'lord', why: "For once the law protects somebody poor." }, { lords: 4, if: (S, c) => c.k === 'lord', why: "One of them may keep a whole field, for a crust." }, { commons: -5, if: (S, c) => c.k === 'lord', why: "The widow's field stays behind his fence." }],
      advocate: 'chancellor', outcome: (S, c) => `${holder(c)} takes the crust home again, wrapped in a cloth. By the evening there is a calendar on the wall of every inn, and the days until the next harvest are being crossed off. Under the last day, somebody has written, "Then."`,
      council: { chancellor: ["It's a terrible law, {grace}. But people will respect you for keeping it."] } },
    { id: 'eat', label: "Eat the crust yourself", hint: "It's half a year old. Without it, the law protects nobody.",
      effects: [{ dread: 5,
      why: "No old law can stop you when you're hungry enough." }, { honor: -4, why: "It was a trick, and everybody saw it." }, { commons: 3, if: (S, c) => c.k === 'lord', why: "The widow gets her field back." }, { lords: 4, if: (S, c) => c.k !== 'lord', why: "Lord Garrick gets his justice after all." }],
      outcome: (S, c) => `It takes you ten minutes, and everybody in the room can hear it. ` + (c.k === 'lord' ? `"But that's mine," says Lord Denholm.` : c.k === 'tess' ? `"I would have put it in water first," says Tess.` : `"That's cheating," says Walt Sturdy.`) + ` You swallow. Now there is no crust any more. There is only ` + (c.k === 'lord' ? `a fence in the wrong place, and it goes back.` : c.k === 'tess' ? `an old woman who shot five deer, and she gets a week in jail for it.` : `a broken jaw, and Walt gets a month in jail for it.`),
      council: { warden: ["You'll break a tooth, child. And everybody will see that you wanted to get around the law."] } },
    { id: 'half', label: "Give the other side half of it", hint: "Then the law protects both of them.",
      effects: [{ commons: 4,
      why: "They haven't laughed so much since the harvest." }, { lords: -3,
      why: "A lord can now be paid back in his own coin." }, { dread: 2,
      why: "Nobody can guess any more what you will do with a law." }],
      advocate: 'whisperer', outcome: (S, c) => (c.k === 'lord' ? `So now the widow has a crust too. She thinks about what it's good for. She has three sons and a hammer. By Friday the fence is back where it was, and a good part of Lord Denholm's orchard is on her side of it.`
      : c.k === 'tess' ? `Lord Garrick puts an iron trap in his forest, and nobody can punish him for it. Tess puts the trap into his bed, and nobody can punish her. Now they have both asked you, very politely, to take the crusts back.`
        : `That night the steward goes to Walt Sturdy's house with six friends and a stick. Walt had thought that he might, and has invited eight. Nobody can be punished for any of it. In the morning they all need the same doctor.`),
      council: { whisperer: ["Then nobody can touch either of them, {grace}. I would so like to see that.", "They'll both be too frightened to move. We'll have peace until the next harvest.", "People who can't be punished aren't frightened."] } },
  ],
});
// send the wood to the wall once, and it's her daughter who comes from then on
const pikeGone = S => !!flag(S, 'pike_gone') || chose(S, 'first_snow') === 'wall';
const pike = S => (pikeGone(S) ? 'Winnie Pike\'s daughter' : 'Winnie Pike');
decision({
  id: 'first_snow', kind: 'petition', act: [1, 2], once: false, cooldown: 8, weight: 0.6, title: "Wood for the wall or the street", scene: 'snow', speaker: 'petitioner', speakerName: S => (pikeGone(S) ? "Winnie Pike's daughter" : "Winnie Pike, of Tallow Row"),
  when: S => is(S, WINTER),
  setup: S => ({ v: chose(S, 'first_snow') === 'wall' ? 'wall' : chose(S, 'first_snow') === 'row' ? 'row' : war(S) ? 'war' : 'first' }),
  text: (S, c) => ({
    first: `The first snow is falling, and you have sixty cartloads of dry wood in your yard. Two people have come for it, and there isn't enough for both. The officer from the town wall needs all of it for your soldiers.\nWinnie Pike needs all of it for Tallow Row, the poorest street in the town. They have been standing out there since eight o'clock, being polite to each other. Both of them have blue lips.`,
    row: `The first snow is falling, and you have sixty cartloads of dry wood. Last time you gave it to Tallow Row, the poorest street in the town. ${pike(S)} has brought you a sack of clean ash for your icy paths, with thanks from everybody there.\nThe officer from the town wall has brought you a jar. There are three frozen toes in it, from his soldiers. He puts it down beside the ash, and says nothing.`,
    wall: `The first snow is falling, and you have sixty cartloads of dry wood. Last time you gave it to the soldiers on the town wall. Their officer has brought you the same list again.\n` + (flag(S, 'pike_gone') ? `Winnie Pike's daughter has come for Tallow Row, the poorest street in the town. She hasn't brought a list this year. She can tell you the names of everybody who is left, she says. It won't take long.` : `A girl has come for Tallow Row, the poorest street in the town. Her mother, Winnie Pike, used to come. The girl has brought her mother's list of names. She has crossed out a lot of them, and the first one is Winnie Pike.`),
    war: `The first snow is falling, you are at war, and you have sixty cartloads of dry wood. The officer from the town wall wants it for your soldiers. A man can't shoot, he says, when he can't feel his hands.\n"${pikeGone(S) ? 'My brother' : 'My boy'} is six, and he can't feel his hands either," says ${pike(S)}, who has come for Tallow Row, the poorest street in the town. Since eight o'clock the officer has been looking for an answer.`,
  })[c.v],
  options: [
    { id: 'row', label: "Send it to Tallow Row", hint: "The soldiers can see the street from the wall.",
      effects: [{ commons: 7,
      why: "You warmed the poorest street in the town." }, { loyalty: -4, seat: 'marshal',
      why: "{marshal} had to go up and tell the men." }, { lords: -3,
      why: "They want soldiers with warm hands between them and the enemy." }], hidden: [{ flag: 'pike_gone', if: (S, c) => c.v === 'wall' }],
      outcome: `By the evening there is smoke over every chimney in Tallow Row. Up on the wall the soldiers stand in the wind. They can see exactly what they are freezing for, their officer tells you. He isn't sure himself if that's a complaint.`,
      council: { marshal: ["Nobody in the street will die of it. Somebody on my wall might lose his fingers."] } },
    { id: 'wall', label: "Send it to the soldiers", hint: "The people of Tallow Row have only their furniture to burn.",
      effects: [{ manpower: 2,
      why: "Men join the army because the barracks are warm." }, { lords: 4,
      why: "The wall comes first, they say. It's their wall too." }, { commons: -7,
      why: "You left the poorest street in the town without wood." }], hidden: [{ flag: 'pike_gone', if: (S, c) => c.v === 'wall' }],
      advocate: 'marshal', outcome: `The soldiers are warm. In Tallow Row people burn their fences, and then their doors, and then their stairs. Now those who live at the top can't get down any more. They let a basket down on a string, and whoever goes past puts something in it.`,
      council: { marshal: ["My men will hold that wall. The street will burn everything that it has.", "The street will manage. People down there have had cold winters before.", "They had nothing left to burn except their own stairs."] } },
    { id: 'lords', label: "Burn the lords' benches too", hint: "Black oak, three hundred years old. Then there is enough for everybody.",
      effects: [{ commons: 5,
      why: "You took wood from the lords to warm the poor." }, { manpower: 1,
      why: "Word gets around that your soldiers don't freeze." }, { lords: -9, why: "They have nothing left to sit on." }], hidden: [{ flag: 'pike_gone', if: (S, c) => c.v === 'wall' }],
      advocate: 'whisperer', outcome: `There is enough for both. When your servants turn the benches over, they find three hundred years of rude words cut into the wood, and most of them are about your family. That winter the lords have to stand when they meet. They're finished in twenty minutes.`,
      council: { whisperer: ["They'll have to stand. I think that we'll be finished early all winter.", "They'll give the benches gladly. Nobody has ever been comfortable on them.", "They had sat on those benches for three hundred years, and hidden a lot under them."] } },
    { id: 'hearth', label: "Ask the magic fire for warmth", hint: S => (revealed(S) ? "You know now whose warmth it would be." : "It never needs wood. The soldiers would get all of yours."), agenda: 'sarn',
      effects: [{ ember: -2 }, { commons: 6,
      why: "Nobody in the poorest street was cold for a week." }, { keepers: 4,
      why: "It's their fire, and everybody is talking about it." }, { honor: -7, if: revealed, why: "You knew whose warmth it was." }], hidden: [{ rel: -5, house: 'hollin', why: "A well froze in the forest people's village that same night, for the first time ever." }, { flag: 'pike_gone', if: (S, c) => c.v === 'wall' }],
      advice: { whisperer: 'There\'s a fire downstairs that never asks for wood. I\'m often asked why we don\'t.' },
      outcome: S => (revealed(S) ? `For a week the stones of Tallow Row are warm, and the children sit on them. So does ${pike(S)}. "Who did this belong to?" she asks the priest. He can't tell her, he says. "No," she says. But she doesn't get up.`
      : `For a whole week the stones of Tallow Row are warm. The snow slides off the roofs. Old women sit out on their steps in their nightgowns, and laugh, and can't believe it. "There must be something wrong with it," says ${pike(S)}.`),
      council: { whisperer: ["It will warm them. But the priests won't like to be asked how it's done.", "There is a fire downstairs that never asks for wood. It won't cost anybody anything.", "People have been asking the priests about it ever since, and they don't answer."] } },
  ],
});
const THAW = S => {
  const her = (!!chose(S, 'fog_walkers') || !!chose(S, 'quiet_village')) && !flag(S, 'thaw_her'), cart = !flag(S, 'thaw_cart') && S.t >= 4;
  return her && (S.t >= 12 || !cart) ? 'her' : cart ? 'cart' : 'mud';
};
decision({
  id: 'the_thaw', kind: 'petition', act: [1, 2], once: false, cooldown: 7, weight: 0.6, title: "What was under the snow", scene: 'waste', speaker: 'marshal',
  when: S => is(S, SPRING) && S.t >= 4,
  setup: S => ({ v: THAW(S) }),
  text: (S, c) => ({
    cart: `The snow has melted, and there is a cart on the north road. Tom Vane is sitting on it, frozen to death, with the reins in his hands. He was bringing you the autumn taxes. When he didn't arrive, you had him called a thief in every market, and his wife lost her house.\nAll the money is there. He had put the box on the seat, to keep it dry. Behind him eighty wagons are waiting to get through.`,
    her: `The snow is melting, and {marshal}, your marshal, has found a woman in it, beside the north gate. She is dead, and she is standing up. She must have been walking when the snow came, says {marshal}, and she didn't stop until it was over her head.\nHer face is turned to the north. Nobody knows who she is. Sixty carts are waiting to use the road, and the workmen don't want to dig any closer.`,
    mud: `The snow has melted, and your great road has turned into mud. It has swallowed two wagons, an ox, and half of an ambassador. He comes from Lady Merrow, the richest woman on the coast, and he's stuck up to his watch chain.\nHe is being very nice about it. Does this happen every spring, he asks. It does. What the road needs is stone, {marshal} tells you, all the way, and that's expensive.`,
  })[c.v],
  options: [
    { id: 'stop', label: (S, c) => ({ cart: "Clear his name in every market", her: "Find out who she is", mud: "Pull the ambassador out first" })[c.v], hint: (S, c) => ({ cart: "You would have to admit that you were wrong.", her: "The carts would have to wait for days.", mud: "The wagons and the ox would have to wait." })[c.v],
      effects: [{ honor: 5, why: "You put a person before the road." }, { commons: 3, why: "People talk about it in every market." }, { gold: -12, scale: true, why: 'As long as the road is closed, nobody pays a toll.' }], hidden: [{ flag: 'thaw_cart', if: (S, c) => c.v === 'cart' }, { flag: 'thaw_her', if: (S, c) => c.v === 'her' }],
      outcome: (S, c) => ({
      cart: `The men who called him a thief go around again. People say that they had never believed it. His wife goes too, and stands at the front. In the last market she asks them to say it again, louder, for the man who bought her house.`,
      her: `She is carried into the gatehouse, and for two days the people of the town walk past to see if they know her. Nobody does. One old man comes back. He still doesn't know her, he says. But somebody ought to sit with her for a while.`,
      mud: `It takes six men and a rope. He comes out with a noise that he'll never live down, and without his trousers. He makes his speech all the same, standing on a board. It's about getting closer to each other.`,
    })[c.v],
      council: { chancellor: ["It will do you honour, {grace}. Every day that the road is closed, it costs us money."] } },
    { id: 'road', label: "Open the road first", hint: (S, c) => ({ cart: "Eighty wagons want to get past him, and they pay.", her: "She has been there since the new year. The carts pay a toll.", mud: "The wagons pay a toll. The ambassador doesn't." })[c.v],
      effects: [{ gold: 30, scale: true }, { honor: -4,
      why: "You let somebody wait for the sake of a few carts." }], hidden: [{ flag: 'thaw_cart', if: (S, c) => c.v === 'cart' }, { flag: 'thaw_her', if: (S, c) => c.v === 'her' }],
      advocate: 'chancellor', outcome: (S, c) => ({
      cart: `By noon the wagons are through. Your clerk counts the money in the box, and it's all there, except for two pennies. There is a note on top. "I have spent two pennies of the crown's money on oats for the horse. I'll pay it back. Tom Vane."`,
      her: `They dig the road free on both sides of her, and leave her standing in a pillar of snow. The sun shines on it all afternoon. When {marshal} goes back for her, there is only a wet place, and footprints that lead away over the field, to the north.`,
      mud: `He quite understands, he says. People visit him until it gets dark, and he keeps his hat on. When they reach him at last, the treaty that he had brought has sunk in the mud. As far as anybody knows, it's still valid.`,
    })[c.v],
      council: { chancellor: ["The carts will bring in money by this evening. People will say that you were in a hurry."] } },
    { id: 'stone', label: (S, c) => ({ cart: "Give his wife the whole box", her: "Lead the road around her", mud: "Build the road in stone" })[c.v], hint: (S, c) => ({ cart: "It's all the taxes from the north.", her: "She would be buried where she stands, with a stone.", mud: "The money will run out long before the road does." })[c.v],
      effects: [{ gold: -45, scale: true }, { commons: 8, if: (S, c) => c.v === 'cart', why: 'You gave her much more than she had lost.' }, { commons: 8, if: (S, c) => c.v === 'her', why: 'You moved a whole road for somebody whom nobody knew.' }, { commons: 8, if: (S, c) => c.v === 'mud', why: 'For two whole miles nobody gets stuck any more.' }, { lords: -3, why: "It was paid for with their taxes." }], hidden: [{ flag: 'thaw_cart', if: (S, c) => c.v === 'cart' }, { flag: 'thaw_her', if: (S, c) => c.v === 'her' }],
      outcome: (S, c) => ({
      cart: `She doesn't want it in her room. Then she opens the lid, and then she does. She buys her house back from the man who got it cheap. He had given her three days to leave, so he gets three days too. It rains on every one of them.`,
      her: `Now the road makes a curve outside the north gate, around a stone with the year on it. Strangers ask what the curve is for. "For a lady," say the drivers, and they slow down.`,
      mud: `It's a beautiful piece of road. It starts at your gate, and after two miles it stops, because the money does. Now you can reach the mud in half the time. Children roll their hoops on it. The ambassador is out. The ox isn't.`,
    })[c.v],
      council: { chancellor: ["It will cost a fortune, {grace}. I'm afraid that people will love it."] } },
  ],
});

wall({ who: 'Vida Ott', when: S => chose(S, 'midsummer_fair') === 'wrestle', text: "Vida Ott, who beat you at wrestling, has brought her pickled eggs. She has that end of the wall to herself." });
wall({ who: 'Walt Sturdy', when: S => chose(S, 'harvest_home') === 'reaper' && !!chose(S, 'loaf_crust') && chose(S, 'loaf_crust') !== 'eat', text: "Walt Sturdy, your best farm worker, has the crust inside his shirt. It doesn't protect him from this, he says." });
wall({ who: 'The one who sings', when: S => chose(S, 'levy_home') === 'keep', text: "The soldier who knows only one song is singing it. Everybody joins in, and gets the third line wrong." });
wall({ who: 'Vita', when: S => !!chose(S, 'after_mend'), text: "Vita, the girl whom you healed, has tied a string beside the fire. She walks along the wall with it." });
