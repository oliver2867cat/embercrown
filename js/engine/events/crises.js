// The cards that the rules raise when a reign goes wrong: the estates at the end of their patience, the streets, the bank, the
// neighbours. Invented names begin with S. A card that can come again has several faces, chosen by cause and by how often it has
// been here; the face is settled when the card arrives (ctx.v). After the lines of dashes: Liora's cart, and three second winds.
import { decision, wall } from '../events.js';
import { HOUSES } from '../data/ids.js';
import { standsIn } from '../data/houses.js';
import { PROVINCES } from '../data/provinces.js';
import { sizeFactor } from '../ledger.js';
import { chose, emberSpent, flag, home, hostIn, lastDraw, owns, revealed, seen, winter, who, status } from '../data/storylib.js';

// ---------------------------------------------------------------------------------------- faces
// Before the last two seasons everything here goes quiet. The estates speak while the old season is still being put away.
const late = S => hostIn(S) <= 2;
const sworn = (S, id, how) => (S.oaths || []).some(o => o.id === id && o.status === (how || 'open'));
const how = (S, p) => (S.prov && S.prov[p] && S.prov[p].how) || 'core';
const few = S => Object.keys(S.prov || {}).filter(p => owns(S, p)).length <= 2;
const rich = (S, n) => S.res.gold >= n * sizeFactor(S) + 5;
const again = (S, k) => Number(flag(S, k)) || 0;
// list: [[key, when, face]]. The faces that are true take turns.
function turn(S, c, count, list) {
  const yes = list.filter(x => !x[1] || x[1](S, c));
  return yes.length ? yes[again(S, count) % yes.length][0] : list[list.length - 1][0];
}
// face: { title, text, by, name, scene, a: { [option id]: { label, hint, outcome, line, council, effects, hidden } } }
// The options of the card itself carry what is the same on every face.
function faced(def, count, list) {
  const F = {}, at = c => (c && F[c.v] ? c.v : list[0][0]);
  for (const x of list) F[x[0]] = x[2];
  const say = (x, S, c) => (typeof x === 'function' ? x(S, c) : x);
  const only = (k, l) => (l || []).map(e => Object.assign({}, e, { if: (S, c) => at(c) === k && (!e.if || e.if(S, c)) }));
  const all = (id, key) => list.reduce((l, x) => l.concat(only(x[0], x[2].a[id][key])), []);
  const part = (id, key) => (S, c) => say(F[at(c)].a[id][key], S, c) || '';
  const d = Object.assign({
    setup: (S, c) => (late(S) ? null : { v: turn(S, c, count, list) }),
    title: (S, c) => say(F[at(c)].title, S, c), text: (S, c) => say(F[at(c)].text, S, c),
    speaker: (S, c) => F[at(c)].by || 'none', speakerName: (S, c) => F[at(c)].name || '',
  }, def);
  if (!list.some(x => x[2].name)) delete d.speakerName;
  if (list.some(x => x[2].scene)) { d.scenes = [def.scene].concat(list.map(x => x[2].scene).filter(Boolean)); d.scene = (S, c) => F[at(c)].scene || def.scene; }
  d.options = def.options.map(o => {
    const out = Object.assign({}, o, { label: part(o.id, 'label'), hint: part(o.id, 'hint'), outcome: part(o.id, 'outcome') });
    out.effects = (o.effects || []).concat(all(o.id, 'effects'));
    out.hidden = [{ inc: count }].concat(o.hidden || [], all(o.id, 'hidden'));
    if (list.some(x => x[2].a[o.id].council)) out.council = (S, c) => F[at(c)].a[o.id].council || null;
    if (list.some(x => x[2].a[o.id].line)) out.advice = Object.assign({ [o.advocate || o.voice]: part(o.id, 'line') }, o.advice);
    delete out.voice;
    return out;
  });
  return decision(d);
}

// ---------------------------------------------------------------------------------------- the commons, brewing
const broken = S => ['vow_shield', 'cold_crown', 'veterans_land'].some(id => sworn(S, id, 'broken')) || S.honor < 32;
faced({
  id: 'commons_brew', kind: 'crisis', fired: 'engine', once: false, cooldown: 4, scene: 'village',
  options: [{ id: 'give', advocate: 'warden' }, { id: 'mend', advocate: 'whisperer' }, { id: 'hard', advocate: 'marshal' }],
}, 'commons_brews', [
  ['hunger', S => S.hungry > 0 || S.res.grain < 12 || (S.laws && S.laws.rations === 2), {
    title: 'Your people have eaten the rats', by: 'petitioner', name: 'Saul, a rat catcher',
    text: `Three hundred people are standing along your kitchen wall. They came when Cook lit the ovens. Nobody shouts, and nobody begs. They close their eyes and breathe in the smell of your bread.\nSaul used to catch rats in Tallow Row, the poorest street in the capital. He has no work now, because people have eaten the rats. "Today we only smell it," he tells you. "When the first child dies, we'll come in and take it."`,
    a: {
      give: { label: 'Feed them from your stores', hint: 'They eat today. Tomorrow the whole town will be standing there.', line: "They're hungry, child, and we have bread. I don't see what there is to think about.", effects: [{ grain: -20, scale: true }, { commons: 11 }],
        outcome: `Cook gives out the bread herself, one loaf each. The last man gets only a crust. He breaks it in two and holds out the bigger half to her. "You haven't had any," he says. Cook shuts herself in the pantry, and nobody dares to knock for an hour.`,
        council: { marshal: ["They'll stand in line and thank us. And tomorrow they'll be hungry again.", "They'll tear the bread out of Cook's hands. We'll be lucky if nobody is trampled.", "They had stood at your wall all morning and never touched the door. They had only wanted somebody to open it."] } },
      mend: { label: 'Eat what they eat', hint: 'One bowl of barley a day, for you and for every lord.', effects: [{ commons: 10 }, { lords: -7,
      why: 'They have been made to eat what their servants eat.' }],
        outcome: `Everyone in the castle now gets one bowl of barley a day. On Friday Lord Denholm goes out to the kitchen wall and offers Saul a gold ring for his turnip. Saul looks at the ring for a long time. Then he eats the turnip.`,
        council: { whisperer: ["The street will love you for it. Your lords have never eaten barley, and they'll hate it.", "Nobody will believe it. They'll say that you eat goose as soon as the door is shut.", "Lord Denholm offered a gold ring for a turnip in front of three hundred people. After that they believed it."] } },
      hard: { label: 'Drive them away', hint: 'Your guards would be pushing people who can hardly stand.', effects: [{ dread: 6 }, { unrest: -10, p: 'seat' }],
        outcome: `Your guards push them down the hill with the handles of their spears. Nobody runs, because nobody has the strength. One old woman stays where she is, sitting against the warm bricks. A guard bends down to shout at her. She has been dead since morning.`,
        council: { marshal: ["They'll go without a fight, because they have no strength left. The town will be afraid of us.", "Hungry people have nothing to lose. They'll fight us all the way down the hill.", "They could hardly stand. One of them had been dead since morning, and nobody had noticed."] } },
    } }],
  ['tax', S => !!S.laws && S.laws.tax >= 2 && !(S.hungry > 0), {
    title: 'Your taxes, paid in eggs', by: 'marshal',
    text: `Sukey Strand had to sell eight hundred eggs this year to pay your taxes. Now she is standing in front of your treasury and throwing eggs at the wall. "That was my new roof!" she shouts. "That was my mother's coffin!"\n{marshal}, your marshal, sent guards to stop her. They are holding her basket for her. She has ten eggs left. Behind her stand two thousand people, and they have brought stones.`,
    a: {
      give: { label: 'Give the money back', hint: 'In coin, from door to door. Your treasury will feel it.', line: "It was their money, child. Nobody ever lost a friend by giving something back.", effects: [{ gold: -55, scale: true }, { commons: 12 }],
        outcome: `Your clerks carry the money back from door to door. Sukey counts hers on the doorstep. Then she goes inside, comes out again and puts an egg into the clerk's hand. You had paid her one egg too much.`,
        council: { chancellor: ["It will hurt us, but it will calm them. They only want what was theirs.", "If we pay her, everybody will say that we owe them double. We'll be paying until winter.", "They had all counted what you took from them, to the last penny. Sukey even gave back what was too much."] } },
      mend: { label: 'Tax the lords instead', hint: 'Their coaches, their hounds, their wine. They have never had to pay before.', line: "I can tell you in which barn each of them hides his best wine.", effects: [{ gold: 20, scale: true }, { commons: 9 }, { lords: -10,
      why: 'They have never had to pay before, and now clerks are counting their dogs.' }],
        outcome: `Your clerks go from castle to castle, counting coaches, hounds and barrels of wine. Lord Farrant, the richest of your lords, has hidden his best coach behind a new brick wall. It would have worked. But his coachman had fallen asleep inside, and now he is shouting.`,
        council: { chancellor: ["It will bring in money, and the street will laugh. The lords will hide what they can and hate us.", "The lords can afford it. They'll grumble for a week, and then they'll pay.", "Nobody in their families had ever paid a tax. Lord Farrant would rather build a wall than start."] } },
      hard: { label: 'Arrest her', hint: 'She goes to jail, and everybody else keeps paying.', effects: [{ dread: 6 }, { gold: 20, scale: true }],
        outcome: `No guard will touch Sukey. The first says that she is his aunt, and so does the second. In the end two men from another town arrest her. Her basket stays on the treasury steps. Nobody dares to move it, and every morning there is another stone in it.`,
        council: { marshal: ["My guards all know her. I'm not sure that I'll find one who will do it.", "It's one woman with a basket. My men will have her in a cell before supper.", "The guards had grown up in her street. Two of them said that she was their aunt."] } },
    } }],
  ['fear', S => S.dread >= 40, {
    title: 'What {whisperer} heard at night', by: 'whisperer',
    text: `Your guards arrest everybody who speaks badly of you. Two hundred people are in jail, some of them for a joke. So now {whisperer}, your spy, has been listening at doors in Tallow Row, the poorest street in the capital.\nIt is the same in every house. A man says loudly that the {ruler} is good and just. His family says yes. Then it goes quiet, and there is another sound. Under the table, somebody is sharpening a knife.`,
    a: {
      give: { label: 'Open the jail', hint: 'Two hundred people go home. Some of them are guilty.', line: "Half of them made a joke, child. My own mother would be in there.", effects: [{ commons: 10 }, { dread: -8 }, { unrest: 6, p: 'seat' }, { lords: -4,
      why: 'Some of those who came out had robbed them.' }],
        outcome: `Two hundred people come up into the yard with their hands over their eyes, because they aren't used to daylight. That evening, in Tallow Row, a man says loudly that the {ruler} is good and just. He stops and thinks about it. "Better than last week, anyway," he says.`,
        council: { whisperer: ["A few real thieves will get out, too. But those knives will go back into the drawer.", "They'll come out angrier than they went in. You'd give that street two hundred leaders.", "They had been in the dark for months. They wanted their families and their beds, and nothing else."] } },
      mend: { label: 'Knock on one of those doors', hint: 'Alone, at supper time, in a street full of sharp knives.', line: "I've only heard them through the door, {grace}. I'd like to know what they say to your face.", effects: [{ commons: 9 }, { dread: -5 }, { lords: -6,
      why: 'They say that a ruler doesn\'t eat soup in Tallow Row.' }],
        outcome: `You knock, and a man inside shouts at once that the {ruler} is good and just. "Thank you," you say. Something heavy is pushed under a bed. Then they let you in and give you soup. You have never seen a bread knife as sharp as theirs.`,
        council: { marshal: ["They'll be too surprised to do anything. All the same, I'd like to wait at the corner.", "You'd be alone in a street full of sharp knives. You won't come out of there again.", "The knives were meant for a monster. Nobody had thought about what to do if you knocked."] } },
      hard: { label: 'Take away their knives', hint: 'Every house is searched. They won\'t even be able to cut bread.', effects: [{ dread: 7 }, { unrest: -10, p: 'seat' }],
        outcome: `Your guards search every house and fill three carts with knives. For a month Tallow Row has to tear its bread. Then the blacksmith reports a theft. The great stone on which he sharpens swords is gone. It weighs as much as a horse, and nobody saw a thing.`,
        council: { marshal: ["It will be quiet for a while. But whenever they tear their bread, they'll think of us.", "No knives, no trouble. In a week they'll have something else to talk about.", "You had taken their knives, so they took the stone that sharpens your swords. They had gone quiet, but they had forgotten nothing."] } },
    } }],
  ['promise', broken, {
    title: 'The man who learned to read', by: 'petitioner', name: 'Samson Strake, a cart driver',
    text: `Samson Strake drives a beer cart. At fifty he has taught himself to read, with only one page to learn from: the oath you swore when you were crowned. It was nailed to the granary door.\nNow he stands in your yard with half the town behind him. Some have brought axes. He puts his finger under the last line. "I will keep my word," he reads. "Did I read that wrong, or did you lie to us?"`,
    a: {
      give: { label: 'Admit that you broke your word', hint: 'Out loud, in front of half the town.', line: "You did break it, child, and everybody knows it. So you may as well say it.", effects: [{ honor: 5 }, { commons: 9 }, { lords: -6,
      why: 'They say that a ruler never admits anything in front of a crowd.' }], hidden: [{ flag: 'met_samson' }],
        outcome: `You say it out loud: you broke your word. Samson asks you how to spell "broke", and you tell him. He kneels down, writes it across the page in big crooked letters, and nails the page back on the granary door. People still stop there to read it.`,
        council: { whisperer: ["The street will respect it. At court they'll say that you have made yourself small.", "Say it out loud, and they'll never believe another word. They'll be over the wall by evening.", "They knew already that you had broken your word. Nobody on a throne had ever admitted it to them before."] } },
      mend: { label: 'Pay for the broken promise', hint: 'Money for every house. From now on a promise has a price.', line: "Half the town is standing behind him. Don't let them go home with nothing.", effects: [{ gold: -60, scale: true }, { commons: 11 }], hidden: [{ flag: 'met_samson' }],
        outcome: `{chancellor}, your chancellor, divides the money by the number of people. The word of a {ruler} turns out to be worth one meat pie each. So that is what the town gets. They eat the pies in the square, standing up, and nobody says thank you.`,
        council: { chancellor: ["They'll take the money and go home. I don't think that anybody will thank us.", "Money in the hand is the best apology there is. They'll cheer for you in the square.", "Divided by the whole town, your word was worth one meat pie. Everybody could work that out."] } },
      hard: { label: 'Take the page away from him', hint: 'Without it he is only a man with a beer cart.', effects: [{ dread: 6 }, { lords: 4,
      why: 'They don\'t like it when a cart driver questions a ruler.' }],
        outcome: `A guard takes the page, and Samson lets it go without a fight. You are halfway up the stairs when you hear his voice again. He is saying your oath from the beginning. He knows it by heart. Then the people behind him join in.`,
        council: { marshal: ["It will shut their mouths for today. But he has read that page a thousand times.", "Without his paper he has nothing to say, and the rest will go home.", "He had learned to read from that one page. He didn't need it any more."] } },
    } }],
  ['colander', null, {
    title: 'Your people have a new king', by: 'chancellor',
    text: `Your court has been empty for a week, and {chancellor}, your chancellor, has found out why. People now take their quarrels to Sim Sallis, a barrel maker. He sits on a barrel in the street, with a kitchen colander for a crown, and judges them.\nIt began as a joke. But he is fair, and he takes no bribes. Yesterday two hundred people knelt to him, and nobody laughed. Forty men with clubs are guarding him.`,
    a: {
      give: { label: 'Make him a real judge', hint: 'A barrel maker would judge your lords, too.', line: "He's fair, child, and he takes nothing for it. How many judges like that have you got?", effects: [{ commons: 11 }, { lords: -9 }], hidden: [{ flag: 'sim_judge' }],
        outcome: `Sim takes the job, but he keeps the colander. On his first morning a farmer accuses Lord Garrick of stealing his horse. "Take off your hat to the court," Sim tells the lord. Lord Garrick stares at the colander. Then he takes off his hat, and loses.`,
        council: { chancellor: ["The people trust him, and they'll trust you for it. The lords will hate to stand before him.", "Give him a salary and he'll soon judge the way we want. They all do.", "Nobody had ever been able to buy him, and your salary didn't buy him either. In his court even a lord could lose."] } },
      mend: { label: 'Let him judge you, too', hint: 'You would stand before a barrel maker and do what he says.', line: "They're laughing at you in the street. It's better to be there when they do it.", effects: [{ gold: -40, scale: true }, { commons: 10 }, { honor: 2 }],
        outcome: `You stand in front of the barrel and ask Sim who is to blame, you or the town. He takes off the colander to think. "Both," he says. "But you have more money." He fines you thirty barrels of beer. You roll the first one down the hill yourself.`,
        council: { chancellor: ["He'll want something from you, and it won't be cheap. But they'll be laughing with you again.", "He'll make a fool of you in front of everybody, and then those forty clubs will come out.", "Sim had never wanted to be king. He had wanted somebody in a crown to stand there and listen."] } },
      hard: { label: 'Take the colander from him', hint: 'There is only one crown in this kingdom, and it is yours.', line: "It's funny now. In a month he'll have two hundred men with clubs, and then it won't be.", effects: [{ dread: 4 }, { lords: 5,
      why: 'They had begun to worry that he would judge them, too.' }, { commons: -3, why: 'They had trusted him.' }],
        outcome: `Two guards take the colander off Sim's head, and he goes home to his barrels. By the end of the week you can't buy a colander anywhere in town. On Sunday you see why. Four hundred people walk past your gate, and every one of them is wearing one.`,
        council: { whisperer: ["Sim will go home. The joke won't. It's too good.", "Without his colander he's a barrel maker. By Sunday nobody will remember him.", "You had taken one colander. Everybody in the town had another one at home."] } },
    } }],
]);

// ---------------------------------------------------------------------------------------- the lords, brewing
const occupied = S => Object.keys(S.prov || {}).some(p => owns(S, p) && ['occupy', 'sack'].indexOf(how(S, p)) >= 0);
const beaten = S => S.lostT !== null && S.lostT !== undefined && S.t - S.lostT < 6;
faced({
  id: 'lords_brew', kind: 'crisis', fired: 'engine', once: false, cooldown: 4, scene: 'feast',
  options: [{ id: 'give', advocate: 'chancellor' }, { id: 'mend', advocate: 'whisperer' }, { id: 'hard', advocate: 'marshal' }],
}, 'lords_brews', [
  ['lost', beaten, {
    title: 'Lord Cade\'s dead son', by: 'marshal',
    text: `Lord Cade's older son died in your last defeat. His brother came home with the horse. Since then he has gone from castle to castle. After dinner he shows your lords the battle, with bread for the hill and forks for the soldiers.\nYou are the salt. He puts you at the far end of the table, behind a jug, where it is safe. "Nobody laughs," says {marshal}, your marshal. "They look at their swords."`,
    a: {
      give: { label: 'Pay for what they lost', hint: 'Horses, armour, ransoms. Every castle will send you a bill.', effects: [{ gold: -65, scale: true }, { lords: 12 }],
        outcome: `The bills come in. Your lords want money for two hundred and six dead horses, although only a hundred and fifty rode out. You pay for all of them. Lord Cade is the only one who sends no bill. "You couldn't pay it," he writes.`,
        council: { chancellor: ["They'll send us shameless bills. If we pay them all, they'll be quiet.", "They're proud men. They'll ask for the horses that they lost, and not for one more.", "Nobody checked the first bill, so the second was longer. Only Lord Cade was too proud, and he had lost a son."] } },
      mend: { label: 'Go and watch him yourself', hint: 'At Lord Cade\'s table. The dead man\'s father will be sitting there.', effects: [{ lords: 10 }, { honor: 3 }, { dread: -7 }],
        outcome: `The boy shows you the battle. Then you pick up the salt and put it where you really stood. It is closer than he had said, but it isn't close enough. He picks up a fork at the front. "That was Stephen," he says. "Now you tell it."`,
        council: { whisperer: ["It will hurt. But afterwards nobody can say that you hide behind a jug.", "He'll say it to your face, and half of the table will reach for their swords.", "He didn't want your head. He wanted to know how his brother died, from somebody who was there."] } },
      hard: { label: 'Send him to guard the border', hint: 'An honour that he can\'t refuse, in a place where nobody listens.', line: "He wants to talk about battles. I'll show him where they happen.", effects: [{ dread: 6 }, { manpower: 1, why: 'Some of his friends go with him.' }],
        outcome: `The boy goes to the border with a sword that is too long. A month later he sends his father a drawing: the table, the bread, the forks, the jug. This time the salt is missing. Lord Cade hangs it in his hall, where everybody can see it.`,
        council: { whisperer: ["He'll go, because he has to. But the story will go on without him.", "No boy, no story. In a month they'll be talking about their dogs again.", "Every lord had seen it on a dinner table by now. His father had it hung on the wall."] } },
    } }],
  ['takes', S => occupied(S) || S.estates.commons - S.estates.lords > 25 || (S.hungry > 0 && !beaten(S)), {
    title: 'Twelve dinners and no knives', by: 'none',
    text: S => (occupied(S) ? `You drove the lords out of the land that you conquered, and your own lords are afraid that they are next.` : `Your lords say that you take everything from them and give it to the common people.`) +
      ` Tonight twelve of them have sent you their own dinners, still hot. On every tray lies a card: "Take this, too."\nCook looks over the trays. Each has a fork and a spoon. "No knives," she says. "They've kept the knives." It is a warning. Their servants stand along the wall and wait for your answer.`,
    a: {
      give: { label: 'Give them back the mill tax', hint: 'Your grandfather took that money from them. They have never forgiven it.', effects: [{ gold: -60, scale: true }, { lords: 11 }],
        outcome: `From now on every lord keeps the money from his own mills. The twelve dinners go back, cold by now, with your thanks. The next morning the same twelve servants are at your door again. This time they have brought you the knives.`,
        council: { chancellor: ["It's a lot of money for an old quarrel. But I believe that it will end it.", "Give them the mills, and next they'll want the bridges. We'll get another twelve dinners next month.", "It had never been about the money. They had waited forty years to hear that your grandfather was wrong."] } },
      mend: { label: 'Eat with all twelve of them', hint: 'Twelve nights of roast meat and wine. Your people will see it.', effects: [{ lords: 9 }, { commons: -7,
      why: 'They could smell every one of those twelve dinners.' }],
        outcome: `It takes twelve nights. On the last one Lord Garrick gives you an old chair. Your grandfather sat in it, he says, on the night when the common people wanted to hang him. "We hid him in our cellar," says Lord Garrick. "Think of that when you feed them."`,
        council: { whisperer: ["They'll be flattered. But down in the street people will be counting your dinners.", "Twelve dinners, and you're friends again. In the street nobody cares where you eat.", "The smell of twelve roasts goes a long way. People could count, and most of them had had soup."] } },
      hard: { label: 'Demand the twelve knives', hint: 'They must give them up now, or rebel openly.', effects: [{ dread: 7 }, { gold: 15, scale: true, why: 'The handles are silver, and nobody asks for them back.' }],
        outcome: `The knives arrive before midnight, wrapped in napkins, with the names of their owners. {marshal}, your marshal, lays them in a row, and counts them three times. Twelve lords sent you their dinner. There are thirteen knives, and on the last one there is no name.`,
        council: { marshal: ["They'll hand them over. They aren't ready for a war yet, and they know it.", "No lord gives up his knife because somebody asks. We'll have to go and fetch them.", "Each of them would have said no, if another had said it first. Nobody did."] } },
    } }],
  ['bored', S => !beaten(S), {
    title: 'Two lords fought over a ditch', by: 'marshal',
    text: `Lord Farrant and Lord Garrick have fought a battle over a ditch between their fields. It lasted from breakfast until it rained, and both say that they haven't felt so well in years. Three men are dead. All three were farmers.\nNow your other lords are writing to {marshal}, your marshal. They have horses and swords, and they ask when it will be their turn. "Give them somebody to fight," he says, "or they'll pick you."`,
    a: {
      give: { label: 'Hold a tournament', hint: 'Blunt swords and a gold cup. They can hit each other instead.', line: "A tournament costs less than a war, {grace}. And we can sell beer to everybody who comes to watch.", effects: [{ gold: -65, scale: true }, { lords: 12 }],
        outcome: `The swords are supposed to be blunt. But in the night every lord has his own sharpened, because he is sure that the others will do the same. Everybody agrees that there has never been a better tournament. On Monday they bury the winner with the gold cup.`,
        council: { marshal: ["They'll love it. But somebody will get hurt, because somebody always cheats.", "With blunt swords nobody can get hurt. It will be the safest week of the year.", "Blunt swords don't stay blunt. Every lord had brought a man with a whetstone."] } },
      mend: { label: 'Give each lord some soldiers', hint: 'They will play at war with other people\'s sons.', line: "A lord who is shouting at soldiers has no time to write letters about you.", effects: [{ lords: 10 }, { manpower: 2, why: 'The ones who don\'t drown learn to march.' }, { commons: -8,
      why: 'Eleven of their sons drowned for a game.' }],
        outcome: `Every lord gets a company of soldiers to train. Lord Denholm wants to know if men in armour can cross a river in flood. They can't. Eleven of them drown. He is very sorry, and he writes to you the same evening, to ask for eleven more.`,
        council: { marshal: ["The lords will be happy. I'm sorry for the boys who will have to play with them.", "It will do those boys good. They'll learn from men with experience.", "All the experience that the lords had was one morning in a ditch."] } },
      hard: { label: 'Make them pay the widows', hint: 'In person, at the door. No lord has ever had to do that.', line: "Three farmers are dead because two lords were bored. Let them explain that to the wives.", effects: [{ dread: 5 }, { commons: 6, why: 'For once a lord had to stand in a farmer\'s kitchen.' }, { lords: -3, why: 'They say that a lord doesn\'t apologize to a farmer.' }, { honor: 3 }],
        outcome: `Lord Garrick goes himself. A widow lets him stand in her kitchen for an hour with the money in his hand. Lord Farrant sends a servant with a purse, and the widow has to sign for it. "Received," it says on the paper, "for one farmer."`,
        council: { chancellor: ["They'll both be furious. One of them may even learn something in that kitchen.", "No lord will do it. They'd rather draw their swords against you than knock at a farmer's door.", "A visit costs less than a war. And Lord Garrick had never seen a farmer's kitchen from the inside."] } },
    } }],
  ['parrot', S => !(S.hungry > 0), {
    title: 'The parrot that speaks like you', by: 'petitioner', name: 'Lord Farrant, your richest lord',
    text: `Lord Farrant once gave you a parrot. It lived in your council room until he asked for it back. Now it repeats, in your voice, everything that you ever said about your lords. He has shown it to all of them.\nTonight he has brought it to your table, under a cloth. Forty guests stop eating. From under the cloth comes your own voice: "Lord Garrick would sell his mother for a horse." Lord Garrick stands up.`,
    a: {
      give: { label: 'Buy the parrot from him', hint: 'He will ask a shameless price, and you will have to pay.', effects: [{ gold: -60, scale: true }, { lords: 9, why: 'The bird can\'t tell them any more what you think of them.' }], hidden: [{ flag: 'has_parrot' }],
        outcome: `The parrot is back in your council room. But it has lived with Lord Farrant, too, and it forgets nothing. One evening, in the middle of a meeting, it says in his voice: "Seven of us are enough. Who is going to stop us?"`,
        council: { chancellor: ["He'll take every penny that he can get, and then they'll stop laughing.", "He only wants to give you a fright. We'll get it for the price of a parrot.", "Forty people were listening. He knew exactly what it was worth to you that the bird should stop."] } },
      mend: { label: 'Let the parrot finish', hint: 'Half an hour of what you really think, with everybody listening.', effects: [{ lords: 10 }, { dread: -8 }],
        outcome: `The parrot has something to say about everyone. Each lord goes red, and then he laughs at the next one. At the end it repeats something that you only ever said at night, when you were alone: "I can't do this." Nobody laughs. Lord Denholm fills your glass.`,
        council: { whisperer: ["They'll be angry for a minute. Then they'll want to hear what you said about the others.", "They'll never forgive you. After tonight you won't have one friend at that table.", "Everybody had been insulted, so nobody was alone with it. Then they heard what you think of yourself."] } },
      hard: { label: 'Make him eat the parrot', hint: 'Tonight, at your table. His friends will have to watch.', line: "He came here to make a fool of you. Let him go home with a full stomach.", effects: [{ dread: 7 }, { lords: -3 }, { honor: -3 }, { commons: 3,
      why: 'For once it was a lord who had to eat what he was given.' }],
        outcome: `Cook brings the parrot in on a silver dish, with its feathers stuck back on. Lord Farrant eats all of it, because you don't tell him that he may stop. For months afterwards none of your lords says a word when you are in the room.`,
        council: { whisperer: ["It will frighten them. Frightened people stop talking, and I like to hear what they say.", "They'll laugh about it for years. Nobody likes Lord Farrant as much as he thinks.", "He had loved that bird. Nobody laughs while a man is made to eat his own pet."] } },
    } }],
]);

// ---------------------------------------------------------------------------------------- the Keepers, brewing
const idle = S => { const l = lastDraw(S); return sworn(S, 'cold_crown') || sworn(S, 'cold_year') || !l || S.t - l.t > 6; };
faced({
  id: 'keepers_brew', kind: 'crisis', fired: 'engine', once: false, cooldown: 4, scene: 'shrine',
  options: [{ id: 'give', advocate: 'warden' }, { id: 'mend', advocate: 'chancellor' }, { id: 'hard', advocate: 'marshal' }],
}, 'keepers_brews', [
  ['quenched', S => !!(S.grey && S.grey.quenched), {
    title: 'The fire that you put out', by: 'petitioner', name: 'Sister Sunniva, a priest',
    text: `You conquered a town and had its magic fire put out. Sister Sunniva had tended that fire all her life. She has walked for three weeks to bring you what is left of it: a pot of cold ash.\nIn front of your priests she hands you a straw. Kneel down, she says, and blow until it burns. Everyone knows that it won't. But your priests are afraid that their fire is next, and they will fight for it.`,
    a: {
      give: { label: 'Kneel and blow on the ash', hint: 'It won\'t burn. Your lords will see you on your knees.', effects: [{ keepers: 10,
      why: 'They saw you on your knees, and they believe that you are sorry.' }, { lords: -5,
      why: 'They saw you on your knees in front of a pot of ash.' }, { dread: -3 }], hidden: [{ flag: 'met_sunniva' }],
        outcome: `You kneel down and blow. The ash flies into your eyes. When you can see again, the whole shrine is on its knees. Your cheeks are wet, and they think that you are crying. Sunniva puts the lid back on her pot. "That was all I wanted," she says.`,
        council: { warden: ["It won't burn. But they'll see you on your knees, and that is what they need.", "She wants to make a fool of you, child. When it doesn't burn, they'll all laugh.", "She had carried that pot for three weeks. Nobody in the shrine thought that it was funny."] } },
      mend: { label: 'Give her and her priests a home', hint: 'Thirty of them lost everything with that fire. They are outside.', effects: [{ gold: -60, scale: true }, { keepers: 12, why: 'Nobody else had taken those thirty in.' }], hidden: [{ flag: 'met_sunniva' }],
        outcome: `Thirty homeless priests get beds and bread. They ask for the night watch at your own fire, which nobody else wants. Every night they sit with their backs to the flames and their eyes on the door. You ask Sunniva who they are guarding it from. "You," she says.`,
        council: { chancellor: ["The priests will calm down. But those thirty won't trust us, whatever we give them.", "Feed them for a month, and they'll forget that there was ever another fire.", "You had put out one fire already. That's why they sat down in front of the next one."] } },
      hard: { label: 'Throw her out', hint: 'She has nowhere to go, and every priest in the shrine is watching.', effects: [{ dread: 5 }, { lords: 4,
      why: 'They are glad when somebody tells a priest to leave.' }, { unrest: 6, p: 'seat' }],
        outcome: `Two guards lead Sunniva out. She sits down at the south gate with the pot in her lap. People kneel in front of it and leave silver. By the end of the month there are more people kneeling at that gate than in your shrine.`,
        council: { marshal: ["She'll go quietly. I don't think that she'll go far, and she won't be alone for long.", "Out of the gate, out of mind. Nobody walks after a woman with a pot of dirt.", "Everybody who was afraid for your fire went to kneel in front of hers."] } },
    } }],
  ['idle', idle, {
    title: 'The sick are waiting for you', by: 'petitioner', name: 'Sister Sabeth, a priest',
    text: S => `The magic fire under your castle could heal the sick, but you don't use it. So Sister Sabeth has given every sick person in the shrine a wooden number. Three hundred of them are waiting for you.\nNumber one died on Tuesday. Sabeth has left him in the front row, with his hat on. ` +
      (!revealed(S) ? `{warden}, who tends the fire, says no: every miracle makes it smaller, and three hundred would put it out. "Then tell them that yourself," says Sabeth.` : flag(S, 'told_realm') ? `She knows the price: for each one who is healed, a stranger freezes. "Let him freeze," she says.` : `She doesn't know the price: for each one whom you heal, a stranger freezes to death.`),
    a: {
      give: { label: 'Sit down and wait with them', hint: 'A whole day among the dying. Your council will have to wait.', effects: [{ keepers: 9,
      why: 'You sat with the sick all day. None of their own had done that.' }, { honor: 2 }, { lords: -7,
      why: 'You had called them to a council that day, and you didn\'t come.' }],
        outcome: `Sabeth gives you number three hundred and seven, and you sit down in the last row. For hours nobody speaks to you. In the evening number two, an old man on two sticks, walks all the way back to you. He asks what you are dying of.`,
        council: { warden: ["You can't heal them by sitting there. But they'll know that somebody saw them.", "They don't want company, child. They want to be healed. They'll shout at you all day.", "They had no strength left to shout. And nobody who wasn't dying had ever sat down with them before."] } },
      mend: { label: 'Send for real doctors', hint: 'They can save some. But these people came for a miracle.', effects: [{ gold: -60, scale: true }, { keepers: 9,
      why: 'Somebody had finally done something for the sick.' }, { commons: 4,
      why: 'Those who lived went home on their own feet.' }],
        outcome: `Two doctors from the free city of Lanternford put their bottles on the altar. They save half of the sick, and they are proud of it. Sister Sabeth brings you a bowl. In it are the wooden numbers of the other half. She has written a name on each.`,
        council: { chancellor: ["Doctors will save some of them. For the others we'd need a miracle, and I can't buy one.", "The priests will throw the doctors out. They don't allow bottles on an altar.", "Sister Sabeth had seen number one die. She'd have let in anybody who could save number two."] } },
      hard: { label: 'Send them all home', hint: 'The shrine will be quiet again. Most of them will die at home.', effects: [{ dread: 4 }, { unrest: -8, p: 'seat', why: 'Three hundred desperate people have left the town.' }, { keepers: 2,
      why: 'The shrine is quiet again, and some of the priests are glad about it.' }, { honor: -4 }],
        outcome: `Your guards take away the numbers and clear the shrine. On the next holy day the sick are back. As you walk to your seat, each of them tells you a number, quietly. "Nineteen." "Twenty." "Twenty-four." They leave a gap for everyone who has died.`,
        council: { marshal: ["They're too weak to fight. But I think that they'll come back.", "Once they're at home, they'll stay there. Nobody who is dying climbs this hill twice.", "At home nobody could help them either. And each of them still knew his number."] } },
    } }],
  ['liora', home, {
    title: 'Your sister robbed the shrine', by: 'petitioner', name: 'Brother Selby, a priest',
    text: `Your sister Liora has taken the gold dish from the altar. She sold it and put a new roof on her house for the poor. "I asked the fire first," she says. "It didn't say no."\nBrother Selby wants her punished. She must crawl through the whole shrine on her knees, in front of everybody. If she refuses, he can't promise what the crowd outside will do to her. Liora is standing behind him, making faces.`,
    a: {
      give: { label: 'Crawl in her place', hint: 'On your knees, in front of the whole town. Your lords will see.', effects: [{ keepers: 11,
      why: 'They had asked for one sinner on her knees, and they got two.' }, { lords: -8,
      why: 'They saw their ruler crawl across a floor.' }], hidden: [{ inc: 'bond' }],
        outcome: `You crawl, and it is further than it looks. Halfway to the altar there is somebody beside you. "Move over," says Liora. She does the rest of it with you, furious. At the altar steps she begins to laugh and can't stop, and neither can Brother Selby.`,
        council: { warden: ["They'll forgive you both. Your lords will wish that they hadn't seen it.", "If you crawl for her today, he'll think of something worse for you tomorrow.", "Brother Selby had wanted to see one person who was sorry. He got two, and one of them was laughing."] } },
      mend: { label: 'Buy the priests a bigger dish', hint: 'A new one for the altar, even larger than the old one.', effects: [{ gold: -65, scale: true }, { keepers: 12, why: 'They have never had a dish that big.' }],
        outcome: `Two men have to carry the new gold dish. On the holy day Liora walks up to the altar and measures it with her hands. "Six roofs," she tells the whole shrine. "That is six roofs." Then she sits down in the front row and sings louder than anybody.`,
        council: { chancellor: ["The priests will be satisfied. Your sister won't be, and she'll say so out loud.", "That will end it. Even your sister will be glad that it's over.", "Liora had just paid for a roof. She couldn't look at that dish without counting."] } },
      hard: { label: 'Search the priest\'s own rooms', hint: 'He makes a lot of noise about stolen gold. See what he has.', line: "Somebody who shouts that loudly about gold usually has some of his own.", effects: [{ gold: 40, scale: true }, { commons: 4 }, { keepers: -4,
      why: 'They don\'t like it when guards look under a priest\'s bed.' }, { dread: 4 }],
        outcome: `Under Brother Selby's bed your guards find a second gold dish, and a third one behind the wine. He says that they are for special occasions. You turn round to see what your sister thinks of that. She isn't there any more. She has gone to fetch a cart.`,
        council: { whisperer: ["We'll find more gold than he'd like. The other priests won't thank us for looking.", "He's loud, but he's honest. We'll find a bed and a candle, and we'll look like fools.", "He had shouted so loudly about one dish because he was afraid that somebody would count the others."] } },
    } }],
  ['sermon', null, {
    title: 'The sermon that won\'t end', by: 'warden',
    text: `On Monday Brother Septimus began to preach about the sins of your family. Today is Thursday, and he hasn't stopped. The priests pass him bread on a pole. He has finished with your grandfather. Your father is next, and then you.\nThe whole town stands on the hill and passes every sentence to the back. "At the end he'll tell them what to do with you," says {warden}, who tends your magic fire. "And they'll do it."`,
    a: {
      give: { label: 'Sit in front and listen', hint: 'He will say it to your face, and the whole town will hear it.', effects: [{ keepers: 10,
      why: 'You sat there for two days and let him say it.' }, { lords: -6,
      why: 'They say that a ruler doesn\'t sit still and listen to insults.' }],
        outcome: `Brother Septimus gets to you on Saturday, before dawn. He holds on to the rail, leans down and looks at you for a long time. "You look tired," he says. That is the end of the sermon. You help him down the steps, and the town goes home.`,
        council: { warden: ["I think that he only wants to be heard. By you, and not by the town.", "He'll tell them to drag you off your seat, child, and they'll do it.", "He had been shouting at a name for a week. Then he looked down and saw how tired you were."] } },
      mend: { label: 'Repair what he complains about', hint: 'Mostly leaking roofs. It is a long and expensive list.', effects: [{ gold: -65, scale: true }, { keepers: 12,
      why: 'There isn\'t one leaking shrine left in the country.' }],
        outcome: `Your masons mend eleven roofs, two bridges and a well. Brother Septimus goes through the list with you and crosses everything off. One thing is left: "Your character." He folds the paper and gives it to you. "That one you'll have to do yourself," he says.`,
        council: { chancellor: ["It will cost us a fortune. After that he'll have hardly anything left to preach about.", "He doesn't care about roofs. If we mend them all, he'll find ten new sins.", "It had been raining on his bed for eleven years. Most of your sins were leaks."] } },
      hard: { label: 'Ring the bells until he stops', hint: 'Nobody will hear a word. They may imagine something worse.', line: "We have eleven bells and strong ringers. I'd like to see him shout against that.", effects: [{ dread: 3 }, { lords: 5,
      why: 'After you, it would have been their turn.' }, { unrest: 5, p: 'seat' }, { keepers: 2,
      why: 'Some of the priests had wanted to sleep since Monday.' }],
        outcome: `The bells ring for two days. Nobody can hear the sermon any more, but the people on the hill go on passing it back, and each of them makes up his own part. By the time it reaches the bridge, you have poisoned two wells and grown a tail.`,
        council: { whisperer: ["If they can't hear him, they'll make it up themselves. That is usually worse.", "After an hour of bells they'll all go home with a headache.", "They had waited since Monday to hear about you. Now they had to invent it."] } },
    } }],
]);

const LOST = 'If you win, it is over. If you lose, your reign ends tonight.';
// ---------------------------------------------------------------------------------------- the People's Rising
const gone = S => !!(S.liora && S.liora.role === 'rebel');
const MARCHERS = { harrowdale: 'The farmers of Harrowdale', lastlight: 'The people of Lastlight, your fort in the north,' };
faced({
  id: 'commons_break', kind: 'crisis', fired: 'engine', once: false, cooldown: 6, urgent: true, scene: 'burning',
  options: [
    { id: 'fight', advocate: 'marshal', effects: [{ do: 'battle', foe: 'rebels', at: 'seat', kind: 'gate', win: 'rising_beaten', lose: 'rising_lost', size: 1, why: LOST }] },
    { id: 'yield', advocate: 'chancellor', effects: [{ do: 'hold', k: 'laws', for: 8 }, { commons: 25 }, { lords: -10, why: 'They will have to pay for the low taxes, and they know it.' }, { do: 'rebels_home', if: (S, c) => !!c.p }] },
    { id: 'walk', advocate: 'warden', effects: [{ do: 'roll', odds: 0.8, win: 'rising_walked', lose: 'rising_lost', why: 'If they listen, they go home. If they don\'t, your reign ends tonight.', if: S => S.honor >= 55 }, { do: 'roll', odds: 0.4, win: 'rising_walked', lose: 'rising_lost', why: 'If they listen, they go home. If they don\'t, your reign ends tonight.', if: S => S.honor < 55 }, { do: 'rebels_home', if: (S, c) => !!c.p }] },
  ],
}, 'risings', [
  ['town', (S, c) => !c.p || c.p === 'cinderfell', {
    title: 'Your people have come for you', by: 'none',
    text: S => `The whole town has risen against you. Thousands of people are outside your gate, and they are breaking it down with a tree trunk. They want bread, low taxes, or a new {ruler}.` + (gone(S) ? ` Your sister Liora is leading them.` : ``) +
      `\nThey are shouting a children's counting rhyme, and on the last line they hit the gate: "And out goes you!" Half of your guards have a mother or a brother out there. If they get in, your reign is over.`,
    a: {
      fight: { label: 'Fight them at the gate', hint: 'Your guards against their own families. If you lose, your reign is over.', outcome: `Your guards form up behind the gate. One of them sees his brother through a crack in the wood and lifts a hand to him, as he would across a street. The brother lifts his. Then the gate breaks.`,
        council: { marshal: ["Some of ours will see their own brothers out there. I can't promise that they'll all fight.", "Our guards know who pays them. Not one of them will think twice.", "One of them had seen his brother through a crack in the gate. They had waved to each other."] } },
      yield: { label: 'Give them what they want', hint: 'Low taxes and full bowls for two years. Your lords would pay for it.', outcome: `They accept. But they don't trust paper any more, so the blacksmith burns your promise into the gate itself with a hot iron, low enough for a child to read. It takes all afternoon, and the whole town watches. "How do you spell 'generous'?" he asks you.`,
        council: { chancellor: ["They'll go home. We'll have to keep our word this time, whatever it costs us.", "Sign it. In a month nobody will remember what it says, and we can raise the taxes again.", "They had it burned into your gate, where every child can read it."] } },
      walk: { label: 'Go out to them alone', hint: S => (S.honor >= 55 ? 'Unarmed. They know that you keep your word. They may listen.' : 'Unarmed. They know what your word is worth. They may not listen.'), outcome: `You leave your sword with {marshal}, your marshal, and go out through the small door beside the gate. It is locked behind you. The shouting stops. Thousands of people are looking at you, and you notice that you don't know what to do with your hands.`,
        council: { warden: ["They'll let you speak. What they'll do after that, I can't tell you, child.", "They'll have you by the throat before you have taken three steps.", "They had only ever seen you from far away. When you came out alone, they forgot to shout."] } },
    } }],
  ['road', (S, c) => !!c.p && c.p !== 'cinderfell', {
    title: '{p} has come for you', by: 'marshal',
    text: (S, c) => (MARCHERS[c.p] || `The people of {p}`) + ` have driven out your soldiers and marched on the capital. This morning your own town let them in.` + (gone(S) ? ` Your sister Liora is with them.` : ``) +
      `\nThousands of people are sitting on the grass below your castle now. "They've brought ladders for our walls," says {marshal}, your marshal, "and a doctor for the wounded. They mean it." They want bread and low taxes, or your crown. If they win, your reign is over.`,
    a: {
      fight: { label: 'Fight them from the walls', hint: 'Your guards against tired people with ladders. If you lose, your reign is over.', outcome: `Your guards line up along the top of the wall. Down on the grass people see them and stand up, without any hurry. A man in the front takes off his glasses and puts them carefully into his pocket. Then he picks up his end of the ladder.`,
        council: { marshal: ["They're tired, but they aren't afraid. They won't run just because they see us.", "They're farmers. When they see helmets along the wall, they'll pick up their baskets and go home.", "They had sold their carts to buy those ladders. They had nothing to go home to."] } },
      yield: { label: 'Give them what they want', hint: 'Low taxes and full bowls for two years. Your lords would pay for it.', outcome: `You sign in front of all of them, on a table that they have carried all the way from {p}. Then they carry it home again. It stands in the inn there now, and nobody is allowed to put a beer on it.`,
        council: { chancellor: ["They'll be gone tomorrow. But they won't forget what we have signed, not for years.", "They want to be taken seriously. Sign something, and in a month they'll have forgotten what it was.", "They had brought a table for it, and they took it home again. Everybody at the inn can show you where you signed."] } },
      walk: { label: 'Go out to them alone', hint: S => (S.honor >= 55 ? 'Unarmed. They know that you keep your word. They may listen.' : 'Unarmed. They know what your word is worth. They may not listen.'), outcome: `You walk out of the gate and across the grass. Nobody stands up for you. You have to step over legs, baskets and sleeping children, and you say "sorry" and "excuse me" until you are in the middle, and your guards on the wall can't see you any more.`, line: "They have walked for days to tell you something, child. Go and let them say it.",
        council: { marshal: ["They'll let you through. What happens in the middle of them, I won't be able to see.", "They won't let you past the first row. You'll be their hostage before you have said a word.", "They had walked for days to see you. Why would anybody stop you from coming closer?"] } },
    } }],
  ['quiet', S => again(S, 'risings') > 0, {
    title: 'Your people have risen again', by: 'none',
    text: S => `Your people have risen against you again, and they have learned from the last time. In the night they pulled the pins out of the hinges of your gate. Only your guards hold it up now, with their shoulders.\n"We can wait," says a friendly voice outside, "until your arms get tired."` + (gone(S) ? ` It is your sister Liora.` : ``) + ` They want what they wanted last time: bread and low taxes. If they get in, your reign is over.`,
    a: {
      fight: { label: 'Let the gate fall on them', hint: 'Then charge over it. If you lose, your reign is over.', outcome: `You count to three, and your guards jump back. The gate is as heavy as ten horses, and it falls slowly. For as long as it takes, you can see their faces, all the way down the hill, and they can see yours. Then it hits the ground.`,
        council: { marshal: ["It will give us a good start. But they'll still be there when the dust has settled.", "It will come down on half of them, and the other half will run.", "The gate fell slowly. They all had time to step back and look at you."] } },
      yield: { label: 'Give them what they want', hint: 'Low taxes and full bowls for two years. Your lords would pay for it.', outcome: `They hang your gate back on its hinges. But this time a promise isn't enough. They send a girl of ten who can count. Every morning for two years she will count your grain. On the second day a sack is missing. She asks to speak to you.`,
        council: { chancellor: ["They'll take it. But this time they won't simply believe us.", "They believed us the last time, and they'll believe us again.", "Last time they had trusted a promise. This time they sent a girl who can count."] } },
      walk: { label: 'Go round to them alone', hint: S => (S.honor >= 55 ? 'By the back door, unarmed. They know that you keep your word.' : 'By the back door, unarmed. They know what your word is worth.'), outcome: `You leave through the kitchen garden, walk round the castle and stand at the back of the crowd. Nobody turns round. "What are we waiting for?" you ask the man beside you. He tells you the whole plan in a whisper. Then he sees who you are.`, line: "They don't hate you, child. They're tired and hungry. Go and look at them.",
        council: { whisperer: ["They're all looking at the gate. You'll be among them before anybody knows it.", "Everybody in this town knows your face. You won't get further than the cabbages.", "Nobody looks behind him when a gate is about to fall."] } },
    } }],
]);
const FEAR = [{ commons: 18, done: true, why: 'The rising is over, and nobody wants to go through that again.' }, { dread: 10, done: true }];
decision({
  id: 'rising_beaten', kind: 'chain', title: 'The sergeant\'s mother', scene: 'dawn', speaker: 'petitioner', speakerName: 'Sergeant Stroud, a gate guard',
  text: `You have beaten the rebels at your gate. Sergeant Stroud held the left side of it for you, with a broken arm. Now he asks for a day off, to bury his mother.\nShe was there, too, on the rebels' side. It was dark. He doesn't know whose spear it was, and it may have been his own. The priest needs a paper that says who killed her.`,
  options: [
    { id: 'write', label: 'Write that you killed her', hint: 'Your name on the paper, so that it isn\'t his.',
      effects: FEAR.concat([{ honor: 5 }]),
      outcome: `You write: "Killed at the castle gate, by order of {name}." Stroud reads it twice. Then he asks for a second one, for his sister. She says that he killed their mother, and she won't open the door to him.`,
      council: { marshal: ["It will help him. I don't know whether it will help him with his family.", "He won't take it. No soldier of mine lets somebody else carry the blame for him.", "It wasn't for himself. His sister had shut her door on him, and he wanted to go home."] } },
    { id: 'medal', label: 'Give him a medal', hint: 'He was brave, and your lords want to see it rewarded.',
      effects: FEAR.concat([{ lords: 6,
      why: 'They like to see that it pays to fight for the crown.' }, { commons: -4, why: 'He got it for fighting them.' }]),
      advocate: 'marshal', outcome: `Stroud salutes, thanks you and says the right words. The paper stays empty. At the funeral he takes the medal off and lays it in the grave with her. Then he salutes again, and he can't get his hand down. Two of your guards have to help him.`,
      council: { marshal: ["The others will be proud of him. I don't think that he will.", "It's just what he needs. A medal tells a man that he did the right thing.", "He knew what he might have done that night. A medal couldn't tell him that it wasn't so."] } },
    { id: 'come', label: 'Go to the funeral with him', hint: 'Hundreds are being buried today. You are the reason.',
      effects: FEAR.concat([{ commons: 4,
      why: 'You helped to dig, and everybody saw it.' }, { lords: -7,
      why: 'They think that nobody should mourn for rebels.' }]),
      advocate: 'warden', outcome: `The graves are in long rows. Nobody says a word to you. At the end of the row an old man is digging for his son, and he is out of breath. Without looking up he holds out the spade to whoever is beside him. It is you.`,
      council: { warden: ["Nobody will speak to you. Go anyway. They'll remember that you were there.", "They'll throw stones at you, child, or worse. You are the one who did this to them.", "They were too tired for stones. There were hundreds of graves to dig, and every hand counted."] } },
  ],
});
decision({
  id: 'rising_walked', kind: 'chain', title: 'Alone in front of thousands', scene: 'village', speaker: 'petitioner', speakerName: 'Selina Stubb, one of the rebels', urgent: true,
  text: S => `You went out to your people alone, without a sword. They had come to throw you off the throne. Now they have gone quiet, row after row, and there is a small empty space around you. Nobody has thought about what comes next.` + (gone(S) ? ` Your sister Liora is there, with her arms crossed.` : ``) +
    `\nA woman steps into the empty space. Her name is Selina Stubb, and the hay fork in her hands is shaking. "Well, go on," she says. "Say something."`,
  options: [
    { id: 'ask', label: 'Ask her what she would do', hint: 'She has thought about it for years. It will cost you money.',
      effects: [{ commons: 25 }, { gold: -60, scale: true }],
      outcome: `Selina knows what she would do. So does everybody else. When it gets dark you are sitting on the back of a cart, writing it down, and the people who came to throw you out are standing in line. The last one wants to complain about his neighbour's goat.`,
      council: { chancellor: ["She'll have a list. They'll all have a list, and it will be expensive.", "She won't have an answer. People like her know how to shout, and nothing else.", "She had lived with your laws for years. She knew better than your council which of them hurt."] } },
    { id: 'afraid', label: 'Tell them that you are afraid', hint: 'It is the truth. Nobody on a throne ever says it.',
      effects: [{ commons: 24 }, { dread: -10 }, { lords: -8,
      why: 'They say that a ruler may be afraid, but must never admit it.' }],
      outcome: `You say it out loud: you are afraid of them. "So am I," says Selina Stubb. She wants to put down the fork, but her fingers won't open. You have to loosen them for her, one by one. At the back, people are beginning to go home.`,
      council: { whisperer: ["After that nobody out there will hurt you. At court they'll tell it as a shameful story.", "If you show them that you're afraid, they'll tear you to pieces.", "They were just as afraid of you. Selina couldn't even open her hands."] } },
    { id: 'home', label: 'Order them to go home', hint: 'As a ruler would. No promise and no apology.',
      effects: [{ commons: 15, why: 'Nobody was hurt, and they are glad to be home.' }, { dread: 8 }, { lords: 6,
      why: 'They heard that one voice had sent thousands of people home.' }],
      outcome: `The people obey. They are halfway down the hill when it strikes them that there are thousands of them and only one of you. You can see it happen. Some stop and turn round. You don't move. Then somebody says that supper is getting cold, and they walk on.`,
      council: { marshal: ["They'll obey, and then they'll start to think. That will be the dangerous moment.", "They won't obey one person without a sword. They have come too far for that.", "They had obeyed the castle all their lives. Their feet began to walk before they had thought about it."] } },
  ],
});
decision({
  id: 'rising_lost', kind: 'story', title: 'Your reign is over', scene: 'burning', speaker: 'petitioner', speakerName: 'A man in a leather apron', urgent: true,
  text: (S, c) => (c.k === 'walk'
    ? `You went out to the rebels alone, with a speech ready. They let you say one sentence. Then they started to walk, without shouting and without stopping, and you were carried along in the middle of them, back through your own gate.\nThe castle is theirs now, and so is the crown. A big man in a leather apron has taken you by the arm. He isn't rough. "We'd like you to leave now," he says. "Please."`
    : `You have lost the battle. The gate is down, and your guards have thrown their spears on a pile. Thousands of people are standing in your castle yard. They have gone quiet, like guests in a house that is too grand for them.\nYou are upstairs, behind a locked door. A big man in a leather apron comes up alone and knocks. "We'd like you to come down now," he says through the door. "Please."`),
  options: [{ id: 'go', label: (S, c) => (c.k === 'walk' ? 'Go with him' : 'Open the door'), hint: 'Your reign ends here.', effects: [{ end: 'rising' }],
    outcome: `The people make room for you, all the way across the yard. Two or three men take off their caps, out of habit. Then they remember that you aren't the {ruler} any more. They stand there with the caps in their hands.` }],
});

// ---------------------------------------------------------------------------------------- the Lords' Night
faced({
  id: 'lords_break', kind: 'crisis', fired: 'engine', once: false, cooldown: 6, urgent: true, scene: 'feast',
  options: [
    { id: 'fight', advocate: 'marshal', effects: [{ do: 'battle', foe: 'rebels', at: 'seat', kind: 'hall', win: 'night_beaten', lose: 'night_lost', size: 1.1, why: LOST }] },
    { id: 'yield', advocate: 'chancellor', effects: [{ gold: -160, scale: true, if: S => rich(S, 160) }, { debt: 250, if: S => !rich(S, 160) }, { lords: 22 }, { commons: -12, why: 'The lords wanted land as well as gold, and they took it from the villages.' }] },
    { id: 'talk', advocate: 'whisperer', effects: [{ do: 'roll', odds: 0.8, win: 'night_talked', lose: 'night_lost', why: 'If it works, they put their knives down. If it doesn\'t, your reign ends tonight.', if: S => !!who(S, 'whisperer') }, { do: 'roll', odds: 0.4, win: 'night_talked', lose: 'night_lost', why: 'If it works, they put their knives down. If it doesn\'t, your reign ends tonight.', if: S => !who(S, 'whisperer') }] },
  ],
}, 'lords_nights', [
  ['salt', null, {
    title: 'Your lords brought knives to dinner', by: 'none',
    text: S => `Twenty of your lords are at dinner with you. Under your plate you find a note from Cook: COUNT THE KNIVES.\nSo you count. There are thirteen on the table. Seven of your lords are holding theirs under the tablecloth. They have had enough of you, and they mean to kill you before the meal is over. Your guards are one floor below. ` + (chose(S, 'cousin_claim') === 'seat' ? `Your cousin Godric, who would like your crown, keeps patting your arm.` : `Young Lord Peverell, one of the seven, isn't eating.`),
    a: {
      fight: { label: 'Shout for the guards', hint: 'You must stay alive until they come. If you lose, your reign is over.', outcome: `You shout. Lord Cade is on his feet first, and his chair falls over. Seven knives come out from under the cloth. You pull it off the table, with all the dishes on it, and behind you the first of your guards climbs in through the window.`,
        council: { marshal: ["My men will need a minute for those stairs. That minute you'll have to get through alone.", "They're old men with full stomachs. They'll drop their knives as soon as you shout.", "They would all hang for bringing those knives. After that nobody puts one down because of a shout."] } },
      yield: { label: 'Ask the lords what they want', hint: 'They will want gold and land. Your people would pay for it.', outcome: `Lord Farrant, the richest of them, pulls a paper out of his sleeve. They wrote it weeks ago: gold for everyone, and the fields of forty villages. You sign it beside the gravy. One after another, seven knives come up from under the cloth, and they cut the cheese.`,
        council: { chancellor: ["They'll take gold and land, and leave you alive. It's the villages that will pay for it.", "They only want to be asked. A few titles and a better wine, and they'll be quiet.", "They had written it all down weeks ago, and there were forty villages on the paper."] } },
      talk: { label: 'Tell them what you know', hint: 'You have a secret on almost every man here. It may not be enough.', outcome: `You talk quietly, and to one man at a time. "Lord Cade," you say, "how is your little girl in Reedwick? Can she walk yet?" Lady Cade has never heard of a girl in Reedwick. She puts down her glass. Lord Cade lays both hands on the table.`,
        council: { whisperer: ["Some of them will be terrified. I can't promise it for all seven.", "There's nobody at that table without a secret. All seven will put their knives down at once.", "You knew what they had done. You didn't know which of them were still ashamed of it."] } },
    }, scene: 'feast' }],
  ['footmen', S => again(S, 'lords_nights') > 0, {
    title: 'Seven servants you don\'t know', by: 'none',
    text: `Your lords wanted to murder you at dinner once before. Tonight they are your guests again. You have counted the knives, and every one of them is on the table. The lords smile and ask if you have been sleeping well.\nBut along the wall stand seven servants whom you have never seen. They stand up straight, like soldiers, and not one of them is holding a dish. They are waiting for a sign.`,
    a: {
      fight: { label: 'Throw the table over', hint: 'It weighs as much as a cart. If you lose, your reign is over.', outcome: `Cook has just come in with the gravy, and she sees at once what you are doing. Together you tip the table over, with all the candles on it. The room goes dark. The seven men have swords, but they have never been in this room. You have eaten here all your life.`,
        council: { marshal: ["In the dark nobody will know who is who. But you know that room, and they don't.", "It's solid oak. They'll have you before you've got it off the floor.", "You weren't alone. Cook had just come in with the gravy, and she has lifted heavier things than that."] } },
      yield: { label: 'Buy them off', hint: 'Gold for the lords, and land that belongs to your villages.', outcome: `You ask one of the strange servants to take a note to Lord Farrant, the richest of the lords. He carries it on a silver tray, and he does it well. When everything is signed, you offer him a job. He goes red. "My mother always said that I had the hands for it," says the man who was hired to kill you.`,
        council: { chancellor: ["They'll take it. It will cost as much as a war, and the villages will pay most of it.", "They won't want money any more. This time they want your head.", "They can only take your head once. From your villages they can take something every year."] } },
      talk: { label: 'Tell them what you know', hint: 'You have found out more since the last time. It may not be enough.', outcome: `You go on eating. "I have a letter here about your bridge, Lord Garrick," you say. "The one that fell down. You were paid for stone, and you built it of wood." Lord Garrick's fork stops in the air. Behind you one of the seven takes half a step, looks at him, and stops too.`,
        council: { whisperer: ["They'll want to hear how much you know. As long as you talk, nobody will move.", "They'll be so frightened that they'll send those seven away before the soup.", "A frightened man doesn't send his killers away. First he wants to know what else you've got."] } },
    }, scene: 'feast' }],
]);
decision({
  id: 'night_talked', kind: 'chain', title: 'The only innocent man at dinner', scene: 'feast', speaker: 'petitioner', speakerName: 'Young Lord Peverell', urgent: true,
  text: `Seven of your lords came to dinner to kill you. You have gone round the table and told them quietly what you know: a forged will, a drowned brother, a bridge. Six of them have given up and put down their knives.\nThe seventh is young Lord Peverell. He is twenty and sickly, and he has never done anything wrong. You know nothing about him. He has shut his eyes and is waiting. The other six are listening.`,
  options: [
    { id: 'salt', label: 'Ask him to pass the salt', hint: 'As if nothing had happened tonight.',
      effects: [{ lords: 21,
      why: 'Nobody has died, and nobody will ever speak of it.' }, { dread: 3 }], hidden: [{ flag: 'peverell_salt' }],
      outcome: `He brings it to you himself, all the way round the table, in both hands. Most of it ends up on the floor. He puts it down in front of your plate, and his knife beside it. Then he is sick into Lord Farrant's hat, and the dinner is over.`,
      council: { whisperer: ["He'll be so relieved that he'll do anything for you. So will the others.", "He still has his knife. He'll come round that table and use it.", "He had never wanted to be there. He had brought a knife because the other six told him to."] } },
    { id: 'clean', label: 'Tell them that he is innocent', hint: 'It is the truth. Six guilty men will hear it.',
      effects: [{ lords: 18,
      why: 'The six know that you will keep quiet, for as long as they behave.' }, { honor: 6 }],
      advocate: 'warden', outcome: `You tell the whole table that there is nothing against Lord Peverell, nothing at all. Six heads turn slowly toward him. Six guilty men know now that one of them is clean, and that he has heard everything. That night he goes home by the back stairs, and he runs.`,
      council: { warden: ["It's kind of you. But he'll be the only clean man in a room full of murderers.", "He'll sleep like a baby tonight, and the others will be ashamed of themselves.", "They weren't ashamed. They were thinking that he could be a witness against them."] } },
    { id: 'invent', label: 'Invent a secret about him', hint: 'A lie. Then all seven of them would be afraid of you.',
      effects: [{ lords: 24,
      why: 'All seven believe now that you know everything.' }, { dread: 7 }, { honor: -6 }],
      outcome: `You tell him about some money that he owes his cousin. He opens his eyes. "Did I do that?" asks Lord Peverell. He lays his knife beside the others. A week later he pays the cousin, who has no idea what it is for and keeps it.`,
      council: { whisperer: ["He's so frightened that he'll believe anything you tell him.", "He knows that he has done nothing. He'll say so, and then they'll all start to doubt you.", "He had come to a dinner with a knife under the table. After that he believed anything about himself."] } },
  ],
});
decision({
  id: 'night_beaten', kind: 'chain', title: 'Five lords on your kitchen floor', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Cook',
  text: `Seven of your lords tried to murder you at dinner, but your guards were faster. Two of the seven are dead. The other five are sitting on the kitchen floor with their hands tied. Lord Farrant says that he had voted against it.\nIf you hang all five, their families will go to war with you. If you let them go, they may try again. Behind you stands Cook with the roast. "And who is this for now?" she asks.`,
  options: [
    { id: 'serve', label: 'Give them their dinner', hint: 'You finish the meal with five murderers. Then they may go home.',
      effects: [{ lords: 20,
      why: 'They had expected the gallows, and they got mutton.' }, { grain: -5 }, { dread: 5 }],
      outcome: `Your guards untie one hand for each of them. Roast mutton has never been chewed so quietly. Out of habit Lord Farrant asks for the salt. You get up and bring it to him yourself. He says thank you, and then he begins to cry.`,
      council: { whisperer: ["They'll be so ashamed that they can't look at you. That lasts longer than fear.", "If you feed them, they'll say that you don't dare to touch them. They'll be back.", "They had sat on that floor for an hour and waited for the hangman. Then you brought them the salt."] } },
    { id: 'whose', label: 'Hang the one who planned it', hint: 'The five of them will have to tell you who it was.',
      effects: [{ lords: 15,
      why: 'Their families get all five of them back alive.' }, { dread: 12 }, { commons: 4,
      why: 'Half the city came to look at them.' }],
      advocate: 'marshal', outcome: `All five say the same name at once: Sir Simon Sturt. He is one of the two dead men. He had really only come about a broken fence. So you hang his coat on the gallows, and the five lords have to stand in front of it until evening.`,
      council: { marshal: ["They'll all agree on a name. I'm not sure that it will be the right one.", "Ask them one at a time, and each of them will give away the others.", "They had had an hour on that floor to agree. And a dead man can't say that it wasn't him."] } },
    { id: 'sons', label: 'Take their eldest sons', hint: 'The boys will live here for as long as their fathers behave.',
      effects: [{ lords: 18, why: 'None of them will risk his son.' }, { dread: 6 }, { honor: -4 }, { gold: 30, scale: true }], agenda: 'dravane',
      outcome: `By the end of the week five boys stand in your yard with their trunks. Their fathers have sent gold for their food. Lord Garrick's son asks how long he has to stay. "Until I can trust your father." He thinks about it. Then he goes upstairs and unpacks everything.`,
      council: { marshal: ["Their fathers will behave. But those boys will know very well what they are here for.", "They'll have a fine time. Boys like horses and swords, and they'll soon forget why they came.", "Lord Garrick's son understood it on the first day. Nobody knows his father better."] } },
  ],
});
decision({
  id: 'night_lost', kind: 'story', title: 'Your last dinner', scene: 'feast', speaker: 'petitioner', speakerName: 'Lord Farrant, your richest lord', urgent: true,
  text: (S, c) => (c.k === 'talk'
    ? `You have told your lords what you know about them, one after another. The first two went pale. The third was Lord Denholm. He listened politely to the end. "Yes," he said. "But we all know that. We've known it for years."\nThe others nodded. Since then nobody at this table has been afraid of you. "Was that all?" asks Lord Farrant. He sounds disappointed. Then he picks up his knife again.`
    : `Your guards have lost the fight. The lords have put your chair back on its legs, and you back into it, at the head of your own table. Somebody has taken your sword away. Lord Cade has cut his hand, and he asks if anybody has a clean napkin.\nNow they are going to kill you. But they are well-mannered men, and nobody likes to begin. "Let's all sit down first," says Lord Farrant.`),
  options: [{ id: 'sit', label: 'Look them in the eye', hint: 'Your reign ends here.', effects: [{ end: 'daggers' }],
    outcome: `Lord Garrick says that they should do it before the food gets cold. They all agree. Then nobody moves, because each of them is waiting for somebody else. Downstairs Cook rings the bell for the next course. All seven get up together and come round the table to you.` }],
});

// ---------------------------------------------------------------------------------------- the Pyre
const steady = S => revealed(S) || sworn(S, 'cold_crown') || S.honor >= 60;
// what the ruler has to say for himself, in front of everybody
const plea = S => (flag(S, 'chose_fire') || emberSpent(S) >= 14
  ? `You hold out your hand, and every flame in the shrine bends down and points at it, like grass in the wind. Somebody screams. You have known for a long time that the fire does this. You had never told anybody.`
  : flag(S, 'told_realm') ? `"I've told you once what the fire does," you say, "and you sang hymns over it." So you tell them again: for everyone it heals, somebody far away freezes to death. This time you say how many there were, and how old. Nobody sings.`
    : revealed(S) ? `You tell them what you know: each miracle of this fire freezes somebody to death, far away. "Light your wood," you say. "I won't ask that fire for one more spark." They can hear that you mean it. One of them drops his torch.`
      : sworn(S, 'cold_crown') || sworn(S, 'cold_year') ? `You tell them that you swore to leave the magic fire alone, and that you have kept your word. "If I broke that promise for you," you say, "what would my next one be worth?" It becomes so quiet that you can hear the rain.`
        : `You tell them about the night when you were crowned. You were alone with the magic fire for the first time, and you wanted to run away. You hadn't planned to say this. In the second row an old priestess puts her hand over her mouth.`);
faced({
  id: 'keepers_break', kind: 'crisis', fired: 'engine', once: false, cooldown: 6, urgent: true, scene: 'shrine',
  options: [
    { id: 'fight', advocate: 'marshal', effects: [{ do: 'battle', foe: 'rebels', at: 'seat', kind: 'gate', win: 'shrine_beaten', lose: 'shrine_lost', size: 1, why: LOST }] },
    { id: 'gold', advocate: 'chancellor', effects: [{ gold: -200, scale: true }, { keepers: 22,
    why: 'Every shrine in the kingdom gets a golden roof.' }] },
    { id: 'keys', voice: 'whisperer', agenda: 'sarn', effects: [{ do: 'hold', k: 'ember', for: 6 }, { keepers: 24,
    why: 'They have wanted that key for a hundred years.' }] },
    { id: 'answer', advocate: 'warden', effects: [{ do: 'roll', odds: 0.75, win: 'shrine_answered', lose: 'shrine_lost', why: 'If they believe you, they let you go. If they don\'t, your reign ends tonight.', if: steady }, { do: 'roll', odds: 0.45, win: 'shrine_answered', lose: 'shrine_lost', why: 'If they believe you, they let you go. If they don\'t, your reign ends tonight.', if: S => !steady(S) }] },
  ],
}, 'pyres', [
  ['simeon', null, {
    title: 'Your priests want to burn you', by: 'petitioner', name: 'Brother Simeon, the eldest priest',
    text: `Your priests have been piling up wood in the shrine since midnight. They believe that you have betrayed the magic fire, and they mean to burn you for it tonight. They call it a trial: if you have kept your oath, the flames won't hurt you.\nBrother Simeon, the eldest, is eighty-one. He has brought you a clean white shirt to wear. "I'm so sorry," he says. "If you're innocent, you won't feel a thing."`,
    a: {
      fight: { label: 'Send the guards against them', hint: 'Soldiers against old priests. If you lose, your reign is over.', outcome: `Brother Simeon nods. He goes down to tell the others, holding on to the rail. When your guards come into the yard, the old men are standing in a row in front of the shrine. Each of them has picked up a log.`,
        council: { marshal: ["They won't run. They believe every word of it, and they'll hit us with what they have.", "They're old men with firewood. When they see a spear, they'll drop it and pray.", "They were ready to burn their own ruler that night. A spear didn't frighten them any more."] } },
      gold: { label: 'Promise them golden roofs', hint: 'For every shrine in the kingdom. He would have to see the gold tonight.', outcome: `You have the chests carried up. Brother Simeon counts the gold into the white shirt, because he has brought nothing else, and ties the sleeves together. He looks ten years younger. He would never have slept again, he says. Then he asks if somebody could lend him a wheelbarrow.`,
        council: { chancellor: ["They'll take it. That old man would be glad of any reason not to light the wood.", "They're holy men. They'll throw the gold at your feet, and then they'll light the wood.", "Brother Simeon had held you in his arms when you were a baby. He had hoped all night for a way out."] } },
      keys: { label: 'Give them the key to the fire', hint: 'The magic fire would be theirs. You would have to ask them for it.', outcome: `It is a big old key, and Brother Simeon needs both hands for it. They go home. The next time you go down to your fire, a boy of twelve stands on the stairs with a lantern. He asks what you want, and if it can wait until after prayers.`,
        council: { whisperer: ["They'll let you live. But it will be a long time before you can use that fire again.", "They'll look after it for you, and you can go down whenever you like. Hardly anything will change.", "Whoever has the key decides who may come in. They had waited for it all their lives."] } },
      answer: { label: 'Go down and speak to them', hint: S => (flag(S, 'told_realm') ? 'You told them once what the fire does. They didn\'t want to hear it.' : revealed(S) ? 'You know what the fire really does. They don\'t. They may not believe you.' : 'Alone, in front of all of them. They may not believe you.'), outcome: plea,
      council: { warden: ["They'll listen to you, child. Whether they'll believe you, I don't know.", "They've waited all night to burn somebody. They won't even let you finish a sentence.", "You had come down alone and stood beside their wood. After that they all wanted to hear what you would say."] } },
    } }],
  ['sabeth', S => again(S, 'pyres') > 0, {
    title: 'Locked in with your own priests', by: 'petitioner', name: 'Sister Sabeth, a priest',
    text: `Your priests wanted to burn you once before. Old Brother Simeon, who was sorry about it, has died since then. Sister Sabeth isn't sorry. While you were praying in the shrine, she came in with half the town behind her, and they pushed the altar against the door.\nNow you are locked in with them. The wood is already piled up. "You had your chance to explain," says Sabeth. "That was the last one."`,
    a: {
      fight: { label: 'Call your guards', hint: 'They are outside, and the door is blocked. If you lose, your reign is over.', outcome: `There is a side door, and your guards have been waiting behind it since Sunday. Sabeth doesn't see it open, but you do. You keep your face still and ask her how long she has been a priest. She tells you, proudly. She has got as far as her mother when she hears the boots.`,
        council: { marshal: ["There's a side door. I've had men behind it since Sunday. She won't see them coming.", "That altar is as heavy as a house. Before we've moved it, you'll be on fire.", "There was a side door. One of the sergeants hadn't trusted Sister Sabeth, and had put men behind it."] } },
      gold: { label: 'Offer them everything you have', hint: 'Your whole treasury, for the shrines. Sabeth has never cared about money.', outcome: `Sister Sabeth says that she doesn't want your money. Then somebody behind her says that the shrine roof in Reedwick is leaking. Somebody else mentions a well. She stands there with her fists clenched, while half the town talks about roofs, and the torches burn down.`,
        council: { chancellor: ["Sabeth won't take it. But she isn't alone in there, and the others have leaking roofs.", "She'll spit on it. You can't buy people who have carried the wood themselves.", "Nobody could buy Sabeth. But half of the town was standing behind her, and they had leaking roofs."] } },
      keys: { label: 'Give her the key to the fire', hint: 'The magic fire would be theirs. You would have to ask them for it.', outcome: `She hadn't expected that. She touches the key with one finger, as if it were hot. They have to push the altar away again, so that she can go down to the fire. She won't let anybody help her, and she doesn't look at you again.`,
        council: { whisperer: ["She'll forget about you on the spot. And she won't give that key back for a long time.", "She'll find out how much work it is, and in a week she'll bring it back.", "She had wanted to be near that fire since she was a girl. To her it wasn't work."] } },
      answer: { label: 'Speak to them once more', hint: 'She says that she won\'t listen. But she hasn\'t lit the wood yet.', outcome: plea,
      council: { warden: ["She'll let you talk. If she only wanted to burn you, she'd have done it by now.", "She has said that she won't listen, child. She'll light that wood before you've opened your mouth.", "She had come with half the town. All of them wanted to hear what you would say, and so did she."] } },
    } }],
]);
decision({
  id: 'shrine_answered', kind: 'chain', title: 'They all want to forgive you', scene: 'shrine', speaker: 'petitioner', speakerName: 'An old priestess', urgent: true,
  text: `Your priests wanted to burn you tonight. You went down and spoke to them, and now nobody wants to light the wood any more. "Well," says an old priestess angrily, "then I forgive you."\nNow all of them want to forgive you. They want to do it one at a time, out loud, and each of them wants to say what for. The line reaches to the door. The first three have come about things that you never did.`,
  options: [
    { id: 'stay', label: 'Listen to every one of them', hint: 'There are hundreds, and you may not argue with anybody.',
      effects: [{ keepers: 21, why: 'Every one of them was heard.' }, { commons: 5 }, { lords: -5,
      why: 'They had been waiting in your hall since morning.' }],
      outcome: `It takes until the next night. You are forgiven for a dead cow, and four times for your father. Half the town stands in that line. The last one is a boy of six. He has thought hard about it, and he forgives you for the rain.`,
      council: { warden: ["They won't forget that you stood there for all of them. Your lords will have to wait.", "Half of them will give up after an hour, child. They've been awake all night.", "Each of them had prepared a sentence, and nobody wanted to go home with it unsaid."] } },
    { id: 'all', label: 'Thank them all at once', hint: 'You haven\'t slept, and neither have they.',
      effects: [{ keepers: 16, why: 'Nobody has to burn anybody.' }, { commons: 3, why: 'The town can go to bed.' }],
      advocate: 'warden', advice: { warden: 'You can hardly stand, child, and neither can they. Say thank you, and let us all go to bed.' }, outcome: `They are disappointed. Each of them had prepared a sentence, and now they have to put on their coats and go. For weeks afterwards they stop you on the stairs, one by one, and forgive you anyway, quickly, under their breath.`,
      council: { whisperer: ["They'll let you go. But they'll each find you later, on some dark staircase.", "They'll be grateful. They've been carrying wood since midnight, and they want to go to bed.", "They had all prepared a sentence. It had to get out somewhere."] } },
    { id: 'back', label: 'Forgive them, too', hint: 'They wanted to burn you alive tonight.',
      effects: [{ keepers: 17,
      why: 'They go home ashamed, and they want to make up for it.' }, { honor: 6 }],
      outcome: `They hadn't thought of that. They had believed that it only went one way. The old priestess goes red. She only carried the small pieces of wood, she says. It is quiet for a while. Then she says, in a different voice, that she had picked out the driest.`,
      council: { warden: ["It will shame them. Some of them have known you since you were born.", "They'll be insulted, child. They believe that they did it for the fire.", "They had all carried wood that night, and they knew what it was for."] } },
  ],
});
decision({
  id: 'shrine_beaten', kind: 'chain', title: 'The girl with the torch', scene: 'ashes', speaker: 'petitioner', speakerName: 'Sorrel, fourteen years old',
  text: `Your guards have beaten the priests who wanted to burn you, and the rest have run away. But behind the woodpile there is still a girl. Sorrel is fourteen, and the priests had chosen her to light the fire.\nShe was told to hold the torch until somebody gave the word. Nobody did. She has been standing there since the fighting, and she won't let go of it. "It's an honour," she tells you. Her teeth are chattering.`,
  options: [
    { id: 'said', label: 'Tell her that she may let go', hint: 'You say that the priests have given the word. It is a lie.',
      effects: [{ keepers: 18,
      why: 'They hear that you gave the girl a bed and sent her home.' }, { dread: 6 }],
      advocate: 'warden', outcome: `Her hands open, and the torch falls. She sleeps in the guardroom for almost two days, under a soldier's coat. When she wakes up, she eats some bread and thanks everybody. Then she asks you, very politely, if you are the one whom she was supposed to burn.`,
      council: { warden: ["She'll let go. She's only waiting for somebody to tell her that it's over.", "She won't believe you, child. She'll only listen to the one who gave her the torch.", "She had been holding that torch all night. She'd have believed anybody who told her to put it down."] } },
    { id: 'would', label: 'Ask if she would have done it', hint: 'She has been taught never to lie.',
      effects: [{ keepers: 15,
      why: 'They had told the girl that you were a monster. She tells them that you aren\'t.' }, { dread: 6 }, { honor: 4 }],
      outcome: `Sorrel doesn't have to think about it. "Yes," she says. Then she sees your face. "But I'd have cried," she says. "I'd have cried the whole time." She says it as if she were giving you a present.`,
      council: { whisperer: ["She'll tell you the truth. I'm afraid that you won't like it.", "She'll say no. What else can she say, with your guards standing all around her?", "She had been told that it was an honour, and that one must never lie. She believed both."] } },
    { id: 'who', label: 'Find out who chose her', hint: 'Somebody gave that torch to a girl of fourteen.',
      effects: [{ keepers: 12,
      why: 'Some of them had said from the beginning that it was wrong.' }, { dread: 10 }, { commons: 6, why: 'They want to see that man in jail.' }],
      advocate: 'marshal', outcome: `You don't have to look for him. An old priest comes back for her. He had three girls to choose from, he says. Two of them were proud. Sorrel cried, so he chose her. He had wanted somebody who was sorry for you. Your guards take him away.`,
      council: { marshal: ["We'll have him by tonight. He'll wish that he had lit it himself.", "He's miles away by now. A man who hides behind a girl doesn't come back for her.", "He hadn't been hiding behind her. He was worried about her, and he came to take her home."] } },
  ],
});
decision({
  id: 'shrine_lost', kind: 'story', title: 'They are piling up the wood', scene: 'shrine', speaker: 'petitioner', speakerName: 'An old priest with a candle', urgent: true,
  text: (S, c) => (c.k === 'answer'
    ? `Your priests listened to you until the end, and some of them cried. But it didn't change their minds. You will be burned tonight. They have locked you in a small room beside the shrine, with a candle.`
    : `Your guards have lost, and the priests have caught you. You will be burned tonight. They have locked you in a small room beside the shrine, with a candle and a jug of water.`) +
    ` You can hear them piling up the wood.\nEvery half hour an old priest looks in and asks if you are warm enough. The third time he remembers what the wood is for, and he has to sit down. He has brought the white shirt.`,
  options: [{ id: 'shirt', label: 'Let him button your shirt', hint: 'Your reign ends here.', effects: [{ end: 'pyre' }],
    outcome: `The shirt is exactly your size. He measured you when you were crowned, he says, just in case. He has trouble with the buttons. He raised three boys, and he never once got their cuffs even. "There," he says at last. Then he holds the door open for you.` }],
});

// ---------------------------------------------------------------------------------------- riot
const ours = (S, c) => how(S, c.p) === 'core';
faced({
  id: 'riot', kind: 'crisis', fired: 'engine', once: false, cooldown: 2, scene: 'burning',
  options: [
    { id: 'guard', advocate: 'marshal', effects: [{ unrest: -25, p: 'ctx' }, { dread: 4 }] },
    { id: 'hear', advocate: 'chancellor', effects: [{ gold: -40, scale: true, why: 'The carters want to be paid, and the woodyard has to be filled again.', if: (S, c) => c.v === 'cold' }, { gold: -40, scale: true, if: (S, c) => c.v !== 'cold' }, { unrest: -20, p: 'ctx' }, { lords: -3, why: 'They don\'t like it when a riot gets what it wants.' }] },
    { id: 'other', advocate: 'whisperer' },
  ],
}, 'riots', [
  ['cold', (S, c) => ours(S, c) && S.t % 4 === 2, {
    title: 'They are burning the tax office', by: 'marshal',
    text: `A thousand people in {p} have set your tax office on fire. They aren't angry. It is the coldest night of the winter, they have no firewood left, and the tax office was the last dry building in town. They are holding out their hands to the flames.\nBut the fire is getting smaller, and they have begun to tear the shutters off the house next door. Your magistrate lives there. He is still inside.`,
    a: {
      guard: { label: 'Send soldiers to clear the street', hint: 'They would push freezing people away from a fire.', outcome: `Your soldiers push the crowd back with their spears, one step at a time. The magistrate is safe. It takes the rest of the night for the fire to burn out, with the soldiers standing around it. In the morning they are the only people in {p} who are warm.`,
        council: { marshal: ["It will be quiet by morning. But we'll be the ones who are standing at their fire.", "They'll fight us for that fire. Cold people don't care about spears.", "They had been out there half the night. Their hands were too stiff to hold a stone."] } },
      hear: { label: 'Get them firewood', hint: 'You would pay for it. Somebody has to find some first.', outcome: `You offer good money for wood, from anywhere. When your magistrate hears that, he climbs out of a back window with a key. Behind the town there is a royal woodyard, full to the roof. He had never dared to open it, he says. Nobody had told him to.`,
        council: { chancellor: ["They aren't criminals. Give them wood, and they'll go home tonight.", "There's no dry wood within fifty miles. We'd pay a fortune, and it would get there in spring.", "There was a royal woodyard behind the town. Your own magistrate had the key and hadn't dared to use it."] } },
      other: { label: 'Let them burn the courthouse', hint: 'Solid oak, two hundred years old. Your lords hold their court there.', effects: [{ unrest: -24, p: 'ctx' }, { commons: 4 }, { lords: -7,
      why: 'It was their court, and now it is ash.' }],
        outcome: `It lasts them until spring, bench by bench, and the people of {p} get through the winter. After that the judge has to hear his cases in a field. They take half as long, now that he gets wet.`,
        council: { whisperer: ["It will keep them warm for weeks. But the lords are proud of that building. They'll be furious.", "It's old, and the wind blows through it. The lords have wanted a new one for years.", "They complain about the wind. But their grandfathers sat on those benches, and their names were carved into them."] } },
    }, scene: 'snow' }],
  ['queue', (S, c) => ours(S, c) && (S.hungry > 0 || S.res.grain < 12 || (S.laws && S.laws.rations === 2)), {
    title: 'A widow gives out your grain', by: 'marshal',
    text: `The people of {p} are hungry. This morning they burned the door off your granary, and since then they have been standing in line. A widow, Susanna Slope, stands in the doorway with a ladle. Everybody gets one cup, and the old people go first.\nBut this is the seed for the fields, and everybody knows it. Your captain told her that this was a riot. She told him to go to the back of the line.`,
    a: {
      guard: { label: 'Send soldiers to stop her', hint: 'Some of your soldiers are standing in that line themselves.', outcome: `Two soldiers carry Susanna out, ladle and all. Now there is a heap of grain and an open door, and nobody is standing in it. That is when the real riot begins. It goes on until dark, and your soldiers need their spears to end it.`,
        council: { marshal: ["She's the one who keeps order there. When she's gone, it will get ugly before it gets quiet.", "It's one woman with a ladle. Without her they'll all go home.", "Nobody had pushed anybody, as long as she was standing in the doorway."] } },
      hear: { label: 'Buy them bread', hint: 'Enough for everybody. Then the seed can go into the ground.', outcome: `When the bread carts arrive, Susanna puts down her ladle. People stand in line for the bread as well. The next day they stand in line again, with their hats held out in front of them, and bring the seed back. In the end one cup is missing. She knows whose it is.`,
        council: { chancellor: ["It will cost us. But they'll leave the seed alone, and that is next year's harvest.", "They'll eat the bread, and the seed as well. Hungry people don't think about next year.", "They were farmers. They knew what they were eating, and most of them had only kept it in their hats."] } },
      other: { label: 'Put her in charge of {p}', hint: 'She has done it for one morning. Your steward has done it for ten years.', effects: [{ unrest: -18, p: 'ctx' }, { grain: 12, scale: true }, { commons: 3 }, { lords: -8,
      why: 'They had chosen the old steward themselves.' }],
        outcome: `Your old steward has to hand her his keys across the ladle. By Friday she has found his second set of books, and by Saturday his second barn, which is full. She sends you a cup of barley out of it. "Everybody gets one," she writes.`,
        council: { whisperer: ["She'll look into every corner. I'm curious to see what she finds. Our lords won't be pleased.", "She'll give everything away in a week, and then she'll write to you for more.", "She had counted every cup that morning. It was your old steward who never let anybody count."] } },
    }, scene: 'village' }],
  ['list', (S, c) => ours(S, c) && ((S.laws && S.laws.levy >= 1) || (S.houses && Object.keys(S.houses).some(h => S.houses[h].status === 'war'))), {
    title: 'Every name on the list is yours', by: 'marshal',
    text: `Your army needs men. So a list was nailed to the inn door in {p}, with the names of a hundred and sixty people who had to go. In the night somebody changed every name on it to yours.\nThis morning a hundred and sixty people with clubs stand in the square. Your captain read out "{name}" a hundred and sixty times, and each time somebody shouted: "Here!" If anybody has to die, they say, let it be you.`,
    a: {
      guard: { label: 'March them all away', hint: 'They answered to the name. Your soldiers would take them at their word.', outcome: `Your soldiers march them to the river, and all the way they answer to your name. The captain calls it the worst day of his life. Whenever he shouts at one of them, he is shouting at you. By evening he is tired of it and lets them go home.`,
        council: { marshal: ["We can make them march. I don't think that we can make soldiers of them.", "Once they're in a line, they'll stop laughing. By tonight I'll have a company.", "They went on answering to your name. You can't give orders to a hundred and sixty rulers."] } },
      hear: { label: 'Pay their mothers first', hint: 'Gold in advance, for everyone who goes.', effects: [{ manpower: 2 }], outcome: `The mothers take it into their own hands. They sit at a table outside the inn, with the money in a pot, and send home everybody who is too young, or sick, or an only child. In the end a hundred and twenty go, and they go willingly.`,
        council: { chancellor: ["It will cost us, and we won't get a hundred and sixty. But those who come will stay.", "No mother sells her son. They'll throw the money at your captain's head.", "Their sons would have been taken anyway, for nothing. Now the mothers could say which of them stayed at home."] } },
      other: { label: 'Go there and answer to it', hint: 'It is your name. You would stand in the last row.', effects: [{ unrest: -20, p: 'ctx' }, { manpower: 1 }, { lords: -6,
      why: 'They say that a ruler doesn\'t stand in a row with farmers.' }, { dread: -3 }],
        outcome: `The captain reads out the list. "Here!" shout a hundred and sixty people. "Here," you say. It goes quiet. Then a woman with a club laughs so much that she has to hold on to your sleeve. That evening sixty of them sign the list with their own names.`,
        council: { whisperer: ["They don't think that you'd ever come. If you do, some of them might really go with you.", "They'll feel that you're making fun of them, and every one of them has a club.", "They had said that you should go to war yourself. You were the first who didn't argue."] } },
    }, scene: 'market' }],
  ['sitting', (S, c) => ['occupy', 'sack'].indexOf(how(S, c.p)) >= 0, {
    title: 'They are sitting in the road', by: 'marshal',
    text: S => `You took {p} by force. This morning all its people came out of their houses and sat down in the road. They don't say a word. Your carts can't get through, and your soldiers there need the food that is on them.\nThree times your captain rode at them to scare them away. The third time his horse refused. Now he asks you what to do about the front row. It is all children` + (winter(S) ? `, and it is snowing.` : `.`),
    a: {
      guard: { label: 'Clear the road', hint: 'Your soldiers would have to begin with the children.', outcome: `Your soldiers pick the children up, one at a time, and put them down at the side of the road. The children walk back and sit down again. This happens six times. After that the soldiers aren't gentle any more. By noon the road is open.`,
        council: { marshal: ["We can do it. But my men have children themselves, and it won't stay gentle for long.", "We carry the children away, and their mothers run after them. It'll be over in ten minutes.", "The children weren't afraid. They got up, walked back and sat down again, six times."] } },
      hear: { label: 'Ask them what they want', hint: 'You took something from them, and they want it back.', outcome: `They want the bell from their tower. Your soldiers had sold it for the copper. You have to buy it back from three different people, and it comes home on a cart, with a crack in it. It sounds like somebody hitting a bucket. But when they hear it, they all stand up.`,
        council: { chancellor: ["It will be something small that we didn't think about. We'll be able to pay for it.", "They'll want their old lord back, and their walls, and their money. There'll be no end to it.", "They could live with new masters. They wanted to hear their own bell in the evening."] } },
      other: { label: 'Go and sit down with them', hint: 'Two days on horseback, and you would leave your guards behind.', effects: [{ unrest: -22, p: 'ctx' }, { honor: 4 }, { dread: -4 }, { lords: -6,
      why: 'They took that town for you, and you sat down in its dirt.' }],
        outcome: `An old woman moves over for you. "You had my son hanged," she says to the road in front of her. You ask for his name. It was Sidney. You sit beside her until it gets dark. When she wants to stand up, she needs a hand, and only yours is there.`,
        council: { whisperer: ["If they wanted to kill you, they'd be standing up. But you won't like what they tell you.", "One of them will have a knife under his coat. They've been waiting for you to come.", "They had left their knives at home that morning, so that nobody could call it a fight."] } },
    }, scene: 'village' }],
  ['coat', (S, c) => how(S, c.p) === 'spare', {
    title: 'They are hanging you in the square', by: 'whisperer',
    text: `Today they are hanging you in {p}. It is only a straw doll that looks like you. But first it had a real trial, and it was found guilty of robbing them with taxes. There is a second rope, and your magistrate has been told to come outside.\n{whisperer}, your spy, has noticed something else. The straw doll is wearing your own green coat. Last spring you left it in the house of the lord who rules {p} for you.`,
    a: {
      guard: { label: 'Send soldiers to stop it', hint: 'Before they use the second rope.', outcome: `Your soldiers save the magistrate and cut the straw doll down. There is a fight over it, and it is torn to pieces. By morning the streets are empty. But there is a straw head on every gatepost in {p}, and every one of them has your nose.`,
        council: { marshal: ["We'll be in time for your magistrate. But we can't arrest everybody who has some straw.", "Without the doll they have nothing left to stand around. They'll go home and be ashamed.", "It takes five minutes to make a new one."] } },
      hear: { label: 'Pay what the court demands', hint: 'The straw doll lost its trial. You would accept the verdict.', outcome: `You pay for three of the four crimes and write a letter about the last one. The second rope is taken down. Then the man who defended the straw doll in court asks you for his fee. He understands the case better now, he says. He could have got you off.`,
        council: { chancellor: ["If we pay, they won't hang anybody. They have kept to the law all day.", "If we pay for a straw doll once, they'll drag another one into court next week.", "They had wanted their money back and a fair trial. They had got both."] } },
      other: { label: 'Ask the lord for your coat', hint: 'It was hanging in his house. You would write to him, and to nobody else.', effects: [{ unrest: -20, p: 'ctx' }, { gold: 25, scale: true }, { lords: -9,
      why: 'One of them was caught, and now they all feel watched.' }],
        outcome: `The lord of {p} brings the coat himself, brushed, over his arm. He is very pale. He can't imagine how it got out of his house. By evening there is no court and no rope in {p}. He has also found some gold in the pockets, he says. You had left no gold in them.`,
        council: { whisperer: ["He lent it to them. When he sees that we know, he'll end it himself, and he'll pay.", "He'll say that it was stolen, and he'll be insulted. Then we'll have a riot and an angry lord.", "Nobody else could have taken it off that hook. He knew it, and he knew that you knew."] } },
    }, scene: 'market' }],
  ['pig', null, {
    title: 'It began with a pig', by: 'marshal',
    text: `This morning two men in {p} had a fight about a pig, because somebody had sold it to both of them. By noon half the town had joined in. By three o'clock they were fighting about the price of salt, which you tax.\nNow your toll house is on fire. Your steward has locked himself into his own jail and swallowed the key. The crowd is breaking down the door to get at him. The pig is on the roof.`,
    a: {
      guard: { label: 'Send in the soldiers', hint: 'It will be quick, and there will be broken heads.', outcome: `It is over in ten minutes, with a few broken heads. Then it is very quiet. The soldiers can't get the pig down. For three days it stands on the roof and looks at everybody who walks by, and people find that they don't want to talk about it.`,
        council: { marshal: ["Ten minutes, and they'll all remember that they have homes to go to.", "There are a thousand of them, and they're enjoying it. We'll be fighting there for a week.", "Most of them had come for a pig and stayed for the noise. Nobody wanted to be hurt for it."] } },
      hear: { label: 'Make salt cheaper', hint: 'It was never really about the pig. You will earn less.', outcome: `You take a penny off the price of salt, and the crowd goes home. Your steward has to wait in his cell until nature brings the key back. Afterwards he asks you to send him to another town. Anywhere, he says, as long as nobody there keeps pigs.`,
        council: { chancellor: ["They're right about the salt. I had hoped that nobody would work it out. They'll go home.", "Give them cheaper salt today, and tomorrow they'll burn something for cheaper beer.", "They had paid too much for their salt for years, and they all knew it, to the penny."] } },
      other: { label: 'Buy the pig from both of them', hint: 'Both men get the full price. Then nobody has lost a pig.', effects: [{ gold: -15, scale: true }, { unrest: -17, p: 'ctx' }, { commons: 2 }],
        outcome: `You pay both men, and everything stops. A thousand people try to remember what else they were angry about. Then a man at the back shouts "Salt!" and it begins again. But half of the town has already gone home. By evening your steward can come out.`,
        council: { whisperer: ["Half of them don't know what it's about any more. Give them an ending, and they'll go home.", "Nobody is thinking about that pig now. You'd be throwing your money into the fire.", "Most of them had only joined in because their neighbours did. When the two with the pig stopped, so did they."] } },
    }, scene: 'burning' }],
]);

// ---------------------------------------------------------------------------------------- revolt
const try_ = [{ do: 'roll', odds: 0.65, win: 'revolt_opens', lose: 'revolt_shut', why: 'If it shames them, they open the gate. If it doesn\'t, you must pay what they ask, or send an army.', if: S => S.honor >= 50 }, { do: 'roll', odds: 0.45, win: 'revolt_opens', lose: 'revolt_shut', why: 'If it shames them, they open the gate. If it doesn\'t, you must pay what they ask, or send an army.', if: S => S.honor < 50 }];
faced({
  id: 'revolt', kind: 'crisis', fired: 'engine', once: false, cooldown: 4, urgent: true, scene: 'wall',
  options: [
    { id: 'army', advocate: 'marshal', effects: [{ dread: 4 }] },
    { id: 'terms', advocate: 'chancellor', effects: [{ do: 'rebels_home' }] },
    { id: 'other', advocate: 'whisperer', effects: try_ },
  ],
}, 'revolts', [
  ['reeve', ours, {
    title: '{p} has thrown you out', by: 'petitioner', name: 'Your steward, on a horse',
    text: `{p} has thrown you out. The people there want to rule themselves. They have put your steward on a horse, facing backwards, and sent him home to you unhurt. All his keys hang on a string around his neck. They have already changed the locks.\nArmed men hold the roads. If you do nothing, you lose {p}. There is a polite letter, and everybody has signed it. The second name on it is the steward's wife.`,
    a: {
      army: { label: 'Take it back with the army', hint: 'You must send a company there yourself, and soon.', outcome: `Your steward shows {marshal}, your marshal, everything on the map: the roads, the ford, the place where the wall is low. Then he comes to his own house beside the mill, and he puts his thumb on it. "Not that one," he says. "My wife is in there."`,
        council: { marshal: ["We can do it. But they're your own people, and some of us have family there.", "It'll be easy. Your steward knows every hole in that wall, and he'll be glad to help us.", "He did help. But his wife had signed that letter, too."] } },
      terms: { label: 'Let them choose their steward', hint: 'And no taxes this year. Every other town will want the same.', effects: [{ gold: -50, scale: true, why: 'You don\'t get any taxes from them this year.' }, { lords: -9,
      why: 'Until now the lords had always chosen the stewards.' }],
        outcome: `They choose his wife. She sends for him, to do the accounts. He rides home the way he came, except that this time he is facing forward. She was always the one who understood the work, he says.`,
        council: { chancellor: ["They'll choose somebody who knows the work. It's the lords who will complain.", "They'll choose whoever shouts loudest at the inn, and in a year there'll be no money left.", "They had watched his wife do his work for years."] } },
      other: { label: 'Send their keys back to them', hint: 'No letter and no threat. It may shame them, or it may not.', outcome: `Your rider takes the keys back, on the same string. He hangs them on the gate of {p}, rings the bell and rides home as fast as he can. Now you have to wait for their answer.`,
        council: { whisperer: ["They'll have an answer ready for an army or a letter. They may not have one for this."] } },
    } }],
  ['forks', (S, c) => how(S, c.p) === 'spare', {
    title: 'He rebels against his will', by: 'petitioner', name: 'A letter from the lord of {p}',
    text: `The lord who rules {p} for you writes that his people have risen against you, and that he is their leader. He asks you not to misunderstand this. He is standing in front because the others are standing behind him, with hay forks.\nHe has been told to write that your taxes are a disgrace. He asked if he could sit down, and they said no. If nobody ends this, you lose {p}.`,
    a: {
      army: { label: 'Take it back with the army', hint: 'You must send a company there yourself, and soon.', outcome: `He writes to you again. He understands that you have to send soldiers, he says. He only asks you not to hurry because of him. Somebody has explained to him that the man in front is the first one who meets the army.`,
        council: { marshal: ["We'll do it. But when we come, that poor fool will be standing in front.", "As soon as he sees our flag, he'll open the gate for us himself.", "He had hay forks in his back. He couldn't have opened a window."] } },
      terms: { label: 'No taxes for a year', hint: 'Not for you and not for their lord. He can\'t very well object.', effects: [{ gold: -85, scale: true }, { lords: -4,
      why: 'The other lords are afraid that their own farmers will hear of it.' }],
        outcome: `They carry their lord home on their shoulders. Now he can't leave his house without being cheered, he writes, and he has begun to enjoy it. Last week he said something rude about you, and somebody gave him a goose.`,
        council: { chancellor: ["They'll go home happy. And that lord will think that he has won something.", "He'll hate them for it. When the forks are gone, he'll take every penny back.", "Nobody had ever cheered for him before."] } },
      other: { label: 'Write to the rebels yourself', hint: 'He will have to read it out to them. It may calm them, or it may not.', outcome: `Your letter says where every penny of their taxes has gone. The lord of {p} has to read it out loud, with the forks at his back. When he comes to the part about his own share, he begins to read more slowly.`,
        council: { whisperer: ["They'll hear you out, because they're curious. What they'll say to his share of it, I can't tell."] } },
    } }],
  ['counted', (S, c) => ['occupy', 'sack'].indexOf(how(S, c.p)) >= 0, {
    title: 'They sent your soldiers home', by: 'petitioner', name: 'Sergeant Sorley',
    text: `You took {p} by force. Last night its people rose up, took the weapons from your soldiers and sent them home in their shirts. Everybody stood along the road and watched, and nobody said a word. "I wish they'd thrown something," says Sergeant Sorley.\nAt the bridge an old man counted your soldiers as they left. He had counted them when they came, too. If you do nothing, you lose {p}.`,
    a: {
      army: { label: 'Take it back with the army', hint: 'You must send a company there yourself, and soon.', outcome: `Sergeant Sorley asks if he can go with them. All of his men have asked. It isn't for revenge, he says. Some of them lived there for two years. One of them has a dog there.`,
        council: { marshal: ["We took it once, and we can take it again. But these men have lived there. It won't be easy for them.", "Our men will be burning to pay them back for those shirts.", "They had lived in that town for two years. They had friends there, and one of them had a dog."] } },
      terms: { label: 'Let them have their own flag', hint: 'You keep the town and the taxes. Their old flag flies over it.', effects: [{ lords: -9,
      why: 'Some of them lost their sons when you took that town.' }, { dread: -8 }, { honor: 2 }],
        outcome: `Within an hour the old flag is up on the tower. They had hidden it in a barrel of flour, and whenever the wind blows, a white cloud comes out of it. The captain who took {p} for you asks if he may stay away from dinner.`,
        council: { chancellor: ["They'll pay their taxes under any flag, if it's theirs. Your captains will be bitter about it.", "Give them a flag today, and tomorrow they'll want their old lord and their old laws back.", "They had hidden that one thing from you in a barrel of flour. It was all they wanted."] } },
      other: { label: 'Go there alone and knock', hint: 'You took their town from them. They may let you in, or they may not.', outcome: `For the last five miles the road is empty. People have taken in their washing and closed their shutters. You get down from your horse in front of the gate and knock. Above you a small window opens.`,
        council: { whisperer: ["They won't hurt somebody who comes alone. Whether they'll open the gate, I don't know."] } },
    } }],
  ['envoy', S => again(S, 'revolts') > 0, {
    title: '{p} is a country now', by: 'petitioner', name: 'Selma Strutt, who sells butter',
    text: `{p} has broken away from you, and it has sent you an ambassador. Selma Strutt comes to your castle every Thursday to sell butter. Today she is wearing a sash. Since Monday {p} has been a country of its own, she says.\nIts soldiers have closed the roads. If you do nothing, you lose {p}. She asks for a room to be ambassador in. The stable would do. But please hurry, she says, because the butter is melting.`,
    a: {
      army: { label: 'Take it back with the army', hint: 'You must send a company there yourself, and soon.', outcome: `Selma Strutt asks if that means war. {marshal}, your marshal, says that it does. She writes it down and asks how the name is spelled. Then she goes out into the yard and sells her butter to your soldiers. Today it costs a penny more.`,
        council: { marshal: ["You can ride across that country in half a day. But they mean it, and so does she.", "As soon as she hears the word war, she'll take off that sash and cry.", "She was an ambassador now. She wrote it down, and then she raised her price."] } },
      terms: { label: 'Sign a treaty with them', hint: 'They get their own court and their own market, for good.', effects: [{ gold: -65, scale: true, why: 'The first present to a new country has to be a big one.' }, { lords: -10,
      why: 'Now their own villages ask why they aren\'t countries.' }],
        outcome: `Selma reads the treaty and looks for tricks. She finds one, and tells you that it was a good one. From now on {p} pays no taxes. It sends you a present every year, which is just as big. You have to send one back. They would like a clock.`,
        council: { chancellor: ["They'll go on paying, as long as we don't call it taxes. It will cost us some pride.", "If we sign that, we'll never see another penny from them.", "They had never minded the money. They had minded being told."] } },
      other: { label: 'Visit the new country', hint: 'On her butter cart. They may be flattered, or they may not.', outcome: `The border is a kitchen chair in the middle of the road. A boy climbs down from it and asks for your papers. You don't have any. Selma Strutt says that she knows you. He looks at her sash, and then he goes to ask somebody.`,
        council: { whisperer: ["Nobody has ever visited them before. They'll be very proud, or very strict. I can't tell which."] } },
    }, scene: 'hall' }],
]);
decision({
  id: 'revolt_opens', kind: 'chain', title: 'They have opened the gate', scene: 'village', speaker: 'none', urgent: true,
  text: (S, c) => ({
    reeve: `You sent the people of {p} their old keys back, without a word, and it shamed them. Out of pride they had changed every lock. Then they found out that they had sent you the new key to the granary, together with the old ones. For three days they couldn't get at their own bread.\nNow they want to belong to you again. They would be glad if nobody talked about it. But your lords want to see somebody punished.`,
    forks: `The lord of {p} read your letter out, word for word, with hay forks at his back. It said that you had heard about the taxes, and it showed where the money had gone. It was quiet for a long time. Then they let him sit down.\nNow they have opened the gate, and they want to talk to you about the numbers. But your lords want to see somebody punished.`,
    counted: `You went alone to {p}, a town that you had taken by force. The old man who counts people opened the gate himself. "One," he said. They showed you everything, and nobody shouted. At the end there was a table in a yard, with one empty chair. Your soldiers had killed the man who used to sit there.\nThey will come back to you. But your lords want to see somebody punished.`,
    envoy: `{p} received you as a guest from abroad. A choir sang the national anthem, an old carol with new words. In the second verse half of them sang the old ones. A man laughed, and then everybody did.\nThey'll belong to you again, they say. They only want to know what will happen to whoever thought of it. Your lords want to see somebody punished.`,
  })[c.v] || `{p} had thrown you out, but now its people have opened the gate again. They have taken off the heavy bar that held it shut and carried it out to you, so that you can see it. Nobody seems to know who should speak first.\nYour lords want to see somebody punished for this.`,
  options: [
    { id: 'drop', label: 'Forgive all of them', hint: 'No names and no punishment, for anybody.',
      effects: [{ do: 'rebels_home', done: true }, { commons: 6 }, { honor: 3 }, { lords: -8, why: 'They had wanted to see somebody hang.' }],
      advocate: 'warden', outcome: `For a month nobody there looks a soldier in the eye. Then a woman sells one of them a cheese at the normal price, and shouts at him because he is standing in her light. After that it is over.`,
      council: { warden: ["They've frightened themselves. It will be strange for a while, and then it will be forgotten.", "If it costs them nothing, child, they'll do it again before the year is over.", "They had been more afraid than you were. Nobody there wanted to go through it again."] } },
    { id: 'six', label: 'Demand the six ringleaders', hint: 'They would have to decide for themselves who that is.',
      effects: [{ do: 'rebels_home', done: true }, { dread: 6 }, { lords: 4,
      why: 'Somebody is in jail, and they don\'t ask who.' }, { commons: -5,
      why: 'You have put two great-grandfathers in jail.' }],
      advocate: 'marshal', outcome: `They send you the six people whom they can spare. Two of them are over eighty, and one is a goose thief from another valley. All six are very polite. They have been told that it is an outing.`,
      council: { marshal: ["They'll send us six people. I don't think that they'll be the right ones.", "They'll hand them over. When it comes to hanging, everybody saves his own neck.", "They had all been in it together. So they sent those who would be missed least."] } },
  ],
});
decision({
  id: 'revolt_shut', kind: 'chain', title: 'Their answer is no', scene: 'wall', speaker: 'none', urgent: true,
  text: (S, c) => ({
    reeve: `You sent the people of {p} their old keys back, to shame them. This morning something came flying over your castle wall, a lump of metal as big as a loaf of bread. They have melted the keys.\n"Nobody throws that by hand," says {marshal}, your marshal. "They've built a machine." There was a note with it, too. They will open the gate for a large sum of gold, or not at all.`,
    forks: `The lord of {p} read your letter out to the rebels, until he came to his own share of the taxes. Then they took it from him and read the rest themselves. Now they are angrier than before.\nThey have tied him to a kitchen chair outside the gate, facing the road on which your army would come. They want a large sum of gold, or nothing will change.`,
    counted: `You rode alone to {p}, the town that you had taken by force, and knocked. The old man who counts people looked out of a small window. "One," he said, and shut it again. You stood there until it was dark, and nobody came.\nThe next morning they sent you a price. They will open the gate for a large sum of gold. Otherwise your army can try.`,
    envoy: `You waited at the border of the new country until a man with glasses came. He was very polite. For a visit you need a form, he said, and that takes three weeks. So Selma Strutt drove you home again on her butter cart.\nThe answer is no, she says. {p} will stay a country, unless you pay a large sum of gold for it or send your army.`,
  })[c.v] || `{p} has thrown you out, and a small boy has brought you its answer. He has learned it by heart. "No, thank you," he says.\nThey will only come back to you for a large sum of gold, or if your army makes them. The boy waits. He has been told not to take a penny for himself, and he is sorry about that.`,
  options: [
    { id: 'army', label: 'Then send the army', hint: 'You must send a company there yourself, and soon.',
      effects: [{ dread: 5 }],
      advocate: 'marshal', outcome: `The maps have been on the table since {p} threw you out. Nobody in the castle is surprised. When you come down into the yard, there is already hay on the carts.`,
      council: { marshal: ["We're ready. We've been ready since the day they threw you out.", "It will take us weeks to get ready. Nobody had thought that it would come to this.", "The sergeants had thought so from the first day. They had loaded the carts without asking."] } },
    { id: 'pay', label: 'Pay what they ask', hint: 'They have raised the price since yesterday.',
      effects: [{ do: 'rebels_home' }, { gold: -110, scale: true }, { lords: -8,
      why: 'They say that from now on every town will name its price.' }],
      advocate: 'chancellor', outcome: `They count the gold out in the open, on a door that they have laid over two barrels. Then they open the gate and go back to work. You hear no more about it, except in a very rude song.`,
      council: { chancellor: ["It's robbery. But they'll keep their side of it, and a war would cost us more.", "They'll take the gold, and the gate will stay shut.", "They were farmers and shopkeepers. They had named a price, and you had paid it."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the bank
const calls = S => again(S, 'bank_calls');
const sum = c => (c && c.n) || 200;
const lots = S => (owed(S) >= 200 ? 'a fortune' : 'money');                // what you owe it, in a word
const ofIt = (S, c) => `${sum(c)} of the ${(S.debt && S.debt.owed) || 400} gold that you owe`;
// The bank asks in the middle of a war with House Merrow as well. The war is another department.
const foes = S => status(S, 'merrow') === 'war';
// at most half of what the bank has asked for. The last few gold of a debt can be the whole of it.
const OFF = [[300, 1e9, 150], [200, 300, 100], [100, 200, 50], [0, 100, 25]];
const forgiven = OFF.map(x => ({ debt: -x[2], if: (S, c) => sum(c) >= x[0] && sum(c) < x[1] })), backAgain = OFF.map(x => ({ debt: x[2], if: (S, c) => sum(c) >= x[0] && sum(c) < x[1] }));
const owed = S => (S.debt ? S.debt.owed : 400);
const forgive = (S, c) => (OFF.filter(x => sum(c) >= x[0])[0][2] >= owed(S) ? 'all of it' : 'a part of it');
const plundered = S => Object.keys(S.prov || {}).filter(p => S.prov[p].how === 'sack' && PROVINCES[p].owner === 'merrow')[0];
faced({
  id: 'bank_call', kind: 'crisis', fired: 'engine', once: false, cooldown: 3, urgent: true, scene: 'council',
  options: [
    { id: 'pay', advocate: 'chancellor', req: (S, c) => (S.res.gold < sum(c) ? 'There isn\'t that much in the chest.' : null), effects: [{ do: 'bank', k: 'pay' }] },
    { id: 'refuse', advocate: 'marshal', effects: [{ do: 'bank', k: 'refuse' }] },
    { id: 'offer', voice: 'chancellor', agenda: 'merrow', req: S => (foes(S) ? 'You are at war with House Merrow, and the bank is theirs. It doesn\'t bargain.' : null), effects: forgiven, hidden: [{ later: 'bank_after', in: 2 }] },
  ],
}, 'bank_calls', [
  ['sallow', S => calls(S) === 0, {
    title: 'The bank wants its money back', by: 'merrow', name: 'The clerk of the Merrow Bank',
    text: (S, c) => (S.traitor && S.traitor.seat === 'chancellor' && S.traitor.struck ? `After its attack on you at the Feast, the Merrow Bank threw out its clerk, Mister Sallow. So it said. Today he is back, and he calls himself Mister Swallow. You still owe the bank ${lots(S)}, and it would like `
    : (foes(S) ? `You are at war with House Merrow. But you also owe its bank ${lots(S)}, and the bank's clerk, Mister Sallow, has come straight through both armies. ` : `You owe the Merrow Bank ${lots(S)}, and today it has sent its clerk, Mister Sallow. `) + `The bank would like `) +
    `${sum(c)} gold of it back, now.\nHe puts a small brass bell on your table. If you refuse, he has to ring it. What happens then? He doesn't know, he says. In all his years nobody has ever refused.`,
    a: {
      pay: { label: 'Pay the money', hint: (S, c) => ofIt(S, c) + '. He will count it twice.', outcome: (S, c) => `He counts it once for the bank, and once more for himself, because he enjoys it. ${sum(c) >= owed(S) ? 'Your debt is paid.' : 'Half of your debt is gone.'} He is already at the door when he remembers the bell. He carries it out with two fingers, so that it doesn't ring.`,
        council: { chancellor: ["It will hurt. But we'll owe them a good deal less, and the bank will like us.", "If we pay him now, he'll be back next month for the rest.", "He had come for his gold, and he got it. Nobody is more patient than a bank that has been paid."] } },
      refuse: { label: 'Refuse, and let him ring', hint: 'You keep the gold. Nobody knows what the bell does.', outcome: `It is a small, thin sound. You both wait. Nobody comes. The clerk turns the bell over to see if it is broken, and finds something engraved inside. He puts on his glasses. "Two per cent more interest," he reads. "For good."`,
        council: { marshal: ["Nobody will come through that door. Banks don't send soldiers. They send bills.", "When he rings that thing, two hundred men with swords will come. I'll get mine ready.", "The bank doesn't need soldiers. It only has to change a number."] } },
      offer: { label: 'Let them count your barns', hint: (S, c) => `They forgive ${forgive(S, c)}. Their clerks would sit in your granaries.`, outcome: `On Monday they arrive: clean young men, one for every barn, each with his own stool. They are polite, and they don't get in anybody's way. By the end of the month they know how many sacks you have, and how many mice.`,
        council: { chancellor: ["They'll know exactly how much grain we have. I'd like to know what they want that for.", "They forgive us a part of it, and they only want to count. I can't find the catch.", "Whoever knows how much grain you have also knows when you'll have to buy some.", 'bank_after'] } },
    } }],
  ['letter', S => calls(S) === 1, {
    title: 'Lady Ysolde has lost her dog', by: 'merrow', name: 'A letter from Lady Ysolde',
    text: (S, c) => `Lady Ysolde of Merrow owns the bank, and you owe her ${lots(S)}. ` + (foes(S) ? `You are at war with her. Still, she has written to you with her own hand, ` : S.traitor && S.traitor.struck && S.traitor.seat === 'chancellor' ? `Her men attacked you at the Feast. Now she writes to you with her own hand, as if nothing had happened, ` : `Today she has written to you with her own hand, `) + `five pages. Most of it is about her dog Penny, who has died. She was fifteen.\nOn the third page, in the middle of a sentence about the dog, there is a number: ${sum(c)} gold, by the end of the month. Then she goes on about Penny.`,
    a: {
      pay: { label: 'Pay, and write about the dog', hint: (S, c) => ofIt(S, c) + ', and a few kind words.', outcome: `Her answer comes with the next ship. Nobody else had written a word about Penny, she says. In the receipt she has made a mistake, by one gold coin, in your favour. Lady Ysolde never makes mistakes. She has put her name beside it.`,
        council: { chancellor: ["She'll take the gold, and she'll remember the kind words. I don't think that she gets many.", "She'll see through it. Nobody writes to her about a dog without wanting something.", "She had written about Penny to everybody who owed her money. Only one answer mentioned the dog."] } },
      refuse: { label: 'Write only about the weather', hint: 'Three pages, and not a word about the number. You keep the gold.', outcome: `It is a good letter, with a very good part about hail. Her answer is one line in the middle of a clean page: "What a pity about your weather." On the back she has written your new interest. It is two per cent higher, for good.`, line: "She has hidden a bill in a letter about a dog. You don't have to find it.",
        council: { whisperer: ["She'll understand you perfectly. She won't shout. She'll only make it more expensive.", "She's grieving. She'll have forgotten that number before your letter gets there.", "She had drawn a line under that number. It was the only line in five pages."] } },
      offer: { label: 'Offer her a piece of riverbank', hint: (S, c) => `Thirty feet of mud. She would forgive ${forgive(S, c)} for that.`, outcome: `It is thirty feet of mud with one old post. Nobody has tied up a boat there since your grandfather died. Lady Ysolde is so pleased with it that she sends you a puppy.`,
        council: { chancellor: ["She never buys mud. She must know something about that riverbank that we don't.", "It's thirty feet of mud and a post. It has never earned us a penny.", "It had never earned a penny, because nobody had ever stood there and asked for one.", 'bank_after'] } },
    } }],
  ['herself', S => calls(S) > 1, {
    title: 'The banker comes in person', by: 'merrow', name: 'Lady Ysolde, who owns the bank',
    text: (S, c) => `Lady Ysolde of Merrow owns the bank, and today she has come in person` + (foes(S) ? `, in the middle of your war. ` : `. `) + (plundered(S) ? `Your army has plundered her town ${PROVINCES[plundered(S)].name}. "It was insured," she says. "The people weren't. And you owe me ${sum(c)} gold, now."` : `She has a cold, and one small bag. "You owe me ${sum(c)} gold, now," she says. She could have sent somebody.`) + `\nBut she wanted to see if you would go red. Your father always did, at the tips of his ears. She leans across the table and looks at yours. "No," she says, and writes it down. Then she waits.`,
    a: {
      pay: { label: 'Have the gold brought up', hint: (S, c) => ofIt(S, c) + '. She will check every coin.', outcome: `Lady Ysolde has a girl with her who counts by ear. The girl closes her eyes and listens to the coins falling into the box, every one of them. "One of them is lead," she says. It is. You have to look for another one.`,
        council: { chancellor: ["She'll be satisfied, and we'll owe her a lot less. And the chest will be empty.", "She'll see how full the chest is, and next time she'll ask for everything.", "She had known for years how full it was. She had only come to look at your ears."] } },
      refuse: { label: 'Tell her no to her face', hint: 'You keep the gold. She has come a long way to hear it.', outcome: `Lady Ysolde thanks you. Most people send her such long letters, she says. She raises your interest by two per cent, for good, in front of your eyes, and blows on the ink until it is dry. Then she asks what there is for dinner.`,
        council: { marshal: ["She won't shout, I think. But she'll charge you for it, and she'll remember it.", "Nobody has said no to her in years. She'll be out of that door in a minute, shouting.", "She wasn't angry at all. For her it was only another number."] } },
      offer: { label: 'Owe her a favour instead', hint: (S, c) => `She forgives ${forgive(S, c)}. She won't say what the favour will be.`, outcome: `She writes it on a small card, and you have to sign it. "One favour," it says, and nothing else. "I'll think of something," says Lady Ysolde. She drops the card into her purse, where there are a great many others.`,
        council: { chancellor: ["One day she'll need something that money can't buy. I don't think that we'll enjoy it.", "A favour isn't even money. We'll never find a cheaper way to pay.", "It was cheap as long as she didn't need it. Then her own bank was in danger.", 'bank_after'] } },
    } }],
]);
faced({
  id: 'bank_after', kind: 'chain', scene: 'harbour', when: S => !!status(S, 'merrow') && !foes(S),
  options: [{ id: 'bear', advocate: 'chancellor' }, { id: 'stop', advocate: 'marshal' }, { id: 'sly', advocate: 'whisperer' }],
}, 'bank_afters', [
  ['sallow', (S, c) => c.v === 'sallow', {
    title: 'Somebody sells your own barley', by: 'chancellor',
    text: `The bank wanted gold from you. You let its clerks count the grain in your barns instead, and they have never left. Now every merchant from here to the sea knows when you will run short, before you know it yourself. The night before, they raise the price.\nThis morning a man was selling barley in the market. He had bought it from you last month, and your seal was still on the sacks. Now it costs twice as much.`,
    a: {
      bear: { label: 'Pay the double price', hint: 'You need the grain. The clerks will stay where they are.', effects: [{ gold: -55, scale: true }, { grain: 8, scale: true }],
        outcome: `The young man on the stool holds the door open for the cart. Last month he wrote your barley down when it left this barn. Now he writes it down again, as it comes back.`,
        council: { chancellor: ["We'll have grain again. And they'll know that we pay whatever they ask.", "If we pay once, the market will calm down, and then they'll leave us alone.", "The clerks were still sitting in your barns. Why should anybody have lowered the price?"] } },
      stop: { label: 'Throw the clerks out', hint: 'The bank will put what it forgave you back on the bill.', effects: backAgain.concat([{ rel: -10, house: 'merrow',
      why: 'Nobody had ever thrown its clerks out before.' }, { commons: 5,
      why: 'The price of bread falls as soon as the clerks are gone.' }]),
        outcome: `They go politely, with their stools under their arms. One of them stops in the yard and tells Cook that there is a bad sack at the back of the third row. She digs it out, and he was right. That week bread gets cheaper in the market.`,
        council: { marshal: ["They won't fight. But the bank will send us a bill for it.", "We'll have to drag them out by their collars, with the whole market watching.", "They had counted your soldiers as well as your sacks. They knew that they had no chance."] } },
      sly: { label: 'Show them a full barn', hint: 'Sand in the sacks, with a little barley on top.', effects: [{ gold: 45, scale: true,
      why: 'You buy when the price falls, and sell some of it again later.' }, { honor: -5 }],
        outcome: `The clerks write down that your barns are full. Within a week the price falls by a third. In the inns they say that there has never been such a harvest. An old man who remembers the last famine hears it, and he cries with joy.`,
        council: { whisperer: ["They only count sacks, so the price will fall. But our own people will believe it, too.", "They're no fools. They'll put a hand into the first sack, and everybody will laugh at us.", "They had been told to count the sacks. Nobody had told them to open one."] } },
    }, scene: 'market' }],
  ['letter', (S, c) => c.v === 'letter', {
    title: 'A harbour on thirty feet of mud', by: 'chancellor',
    text: `Lady Ysolde, who owns the bank, wanted gold from you. You gave her thirty feet of muddy riverbank instead. Now a crane stands there, and a customs house. Everything that you send down the river has to pay.\nWithin a year you will have paid back all that she forgave you. After that it is pure profit for her. The puppy that she sent you has grown up. It lies in front of the customs house and doesn't come when you call.`,
    a: {
      bear: { label: 'Pay at her customs house', hint: 'It is legal. You signed it.', effects: [{ gold: -65, scale: true }, { rel: 5, house: 'merrow', why: 'You are her best customer.' }],
        outcome: `The clerk at the customs house gives you a small discount, because you live nearby. On the first cold morning you see that somebody has built a kennel for the dog. It has a brass sign on it: PROPERTY OF THE BANK.`,
        council: { chancellor: ["It will cost us something every month, and she'll be very friendly about it.", "When she sees how much we pay, she'll be ashamed, and she'll lower it by herself.", "She had known from the start how much you would pay. That was why she wanted the mud."] } },
      stop: { label: 'Build your own landing place', hint: 'Further up the river, on your own land. It will take a lot of wood.', effects: [{ mat: -30, scale: true }, { rel: -8, house: 'merrow' }, { commons: 4, why: 'The whole town has helped to build it.' }],
        outcome: `It stands fifty yards further up, and it is twice as long as hers. The whole town has helped to carry the wood. Lady Ysolde sends you her congratulations. She has just bought the next bend of the river, a little way below it.`,
        council: { marshal: ["People will be proud of it. But I don't think that she'll just stand there and watch.", "Then her crane can stand there and rust, and she'll have to give up.", "It's a long river. There were plenty of people further down who were glad to sell some mud."] } },
      sly: { label: 'Dig the river a new bed', hint: 'A few yards to the side. Her harbour would stand in a field.', effects: [{ gold: -35, scale: true }, { rel: -14, house: 'merrow', why: 'A crane is no use in a meadow.' }, { lords: 5,
      why: 'They have waited a long time to see somebody fool that bank.' }],
        outcome: `It takes a dozen men and one wet night. In the morning Lady Ysolde has a crane and a customs house in the middle of a meadow. Your lords drink to it for a week. The dog swims across to you and shakes itself dry, all over {chancellor}.`,
        council: { whisperer: ["It can be done in one night. She'll be furious, and the whole country will laugh.", "You can't move a river in secret. She'll have a judge there before breakfast.", "The contract gave her thirty feet of riverbank. It didn't say where the river had to be."] } },
    } }],
  ['herself', (S, c) => c.v === 'herself', {
    title: 'She wants her favour now', by: 'merrow', name: 'A letter from Lady Ysolde',
    text: `You owe Lady Ysolde, who owns the bank, one favour. You signed it on a card, and now she has sent you the card. On Saturday you are to stand up in the market and say that your own money is in her bank, and that it is safe there.\nPeople are whispering that the bank is broke, and hundreds are standing in line for their savings. {whisperer}, your spy, has looked into it. They are right.`,
    a: {
      bear: { label: 'Say that the money is safe', hint: 'It is a lie. Poor people will leave their savings there because of you.', effects: [{ honor: -8 }, { rel: 14, house: 'merrow', why: 'You have saved her bank.' }, { gold: 50, scale: true, why: 'She pays well for a good lie.' }],
        outcome: `You say it well, and the line breaks up. On the way back to your horse a widow stops you, Susan Sedge. She had already taken out her savings and tied them into her apron, she says. Now she has put them back again. She wants to thank you.`,
        council: { chancellor: ["They'll believe you, and the bank will live. You may not like their faces when they thank you.", "Nobody believes a ruler who talks about money. They'll go on standing in line.", "You had never spoken about a bank before. So they thought that it must be true."] } },
      stop: { label: 'Refuse, and pay for the favour', hint: 'She will write down a price, and you will owe her that.', line: "You promised her a favour, {grace}. Nobody can ask you to lie to poor people for her.", effects: [{ debt: 150 }, { rel: -12, house: 'merrow',
      why: 'She had counted on you, and you weren\'t there.' }, { honor: 3 }],
        outcome: `She crosses out "one favour" and writes a number in its place. On Saturday she sits in the bank's window, where the whole line can see her, and slowly eats a bun. People look at her, and they go home. The bank survives without you, by half a day.`,
        council: { whisperer: ["She'll find another way. She always does. And she'll remember who didn't help her.", "Then the bank will be finished by Saturday, and nobody will ever ask us for that money.", "Lady Ysolde had sat in the window and eaten a bun. Nobody who is broke can look so calm, people thought."] } },
      sly: { label: 'Tell them the truth', hint: 'You can prove it. By Monday the bank would be finished.', line: "I have it all on paper, {grace}: every coin that isn't there any more.", effects: [{ rel: -30, house: 'merrow' }, { power: -2, house: 'merrow' }, { commons: 7, why: 'They know who told them the truth.' }, { debt: -9999 }], hidden: [{ flag: 'bank_broke' }],
        outcome: S => `The first five hundred people get their money. The rest find a locked door. ` + (owed(S) > 0 ? `Your own debt is gone, together with the bank. ` : ``) + `Lady Ysolde sells her silver and her chairs, but there isn't enough for the others.`,
        council: { chancellor: [S => (owed(S) > 0 ? "It will be the end of the bank, and of our debt. Many people will lose their savings." : "It will be the end of the bank. Many people will lose their savings."), "She'll find some money somewhere. The rich always do. And then she'll come for us.", "There was nothing left to find. That was why she had needed you."] } },
    }, scene: 'market' }],
]);

// ---------------------------------------------------------------------------------------- what the neighbours want
const dues = c => (c && c.n) || 30;
const asked = (S, h) => !!flag(S, 'asked_' + h), ASKED = HOUSES.map(h => ({ flag: 'asked_' + h, if: (S, c) => c.h === h }));
const paidBefore = (S, c) => !!(S.houses && S.houses[c.h] && S.houses[c.h].duesN);
const from = h => (S, c) => c.h === h && !asked(S, h) && !(h === 'sarn' && standsIn(S, h));
// with the Baron under the ground, or in your cellar, it is his wife who comes
const away = S => !!(flag(S, 'ulric_dead') || flag(S, 'ulric_jailed'));
const rider = S => (away(S) ? 'Runa' : 'Baron Ulric');
faced({
  id: 'house_demand', kind: 'house', fired: 'engine', once: false, cooldown: 3, scene: 'wall',
  options: [
    { id: 'pay', advocate: 'chancellor', effects: [{ do: 'dues', why: 'They leave you alone for as long as you pay.' }, { lords: -5, why: 'They say that whoever pays one neighbour will soon have to pay all of them.' }], hidden: ASKED },
    { id: 'no', advocate: 'marshal', effects: [{ lords: 4, why: 'They like it when somebody says no.' }, { rel: -6, house: 'ctx', why: 'They had already counted on the money.' }], hidden: ASKED },
    { id: 'reply', advocate: 'whisperer', hidden: ASKED },
  ],
}, 'demands', [
  ['varkald', from('varkald'), {
    title: S => (flag(S, 'ulric_dead') ? 'The Baron\'s widow wants money' : flag(S, 'ulric_jailed') ? 'The Baron\'s wife wants money' : 'The Baron wants money'), by: 'varkald',
    text: (S, c) => (flag(S, 'ulric_dead')
    ? `Baron Ulric, who used to tax your road, is dead. Now his widow Runa sits on her horse in front of your gate, in his fur coat, which is too big for her. She wants ${dues(c)} gold from you every season, for using the road.\n"He'd have told you a proverb," she says. "Something with a dog. I never listened." She isn't laughing. If you refuse, she may come back with an army this summer.`
    : flag(S, 'ulric_jailed') ? `Baron Ulric, who used to tax your road, is sitting in your jail. So his wife Runa has ridden up to your gate. She wants ${dues(c)} gold from you every season, for using the road. If you refuse, she may come back with an army this summer.\nThe Baron has sent her a proverb from his cell: "A dog that pays for his dinner never gets bitten." Runa reads it twice. "He doesn't pay for his," she says.`
      : `Baron Ulric of Varkald, your neighbour, has ridden up to your gate himself. He wants ${dues(c)} gold from you every season, for the road. "Which road?" you ask. "Yours!" says the Baron happily. If you refuse, he may come back with an army this summer.\nHe has a proverb for it: "A dog that pays for his dinner never gets bitten." Then he says it again, slowly. He is trying to work out which of you is the dog.`),
    a: {
      pay: { label: 'Pay for your own road', hint: 'Every season, for two years. For that long there will be peace.', outcome: S => `The money is counted out loud, on horseback, in front of your gate. "No hard feelings?" asks ${rider(S)}, and waits for an answer, as if it were a real question. Your whole castle is standing on the wall and watching.`,
        council: { chancellor: ["For two years we'll have peace on that border. Our lords will call it shameful.", "If we pay now, they'll be back next year and ask for twice as much.", "They would rather be paid every season than fight for it once. So they didn't ask for more."] } },
      no: { label: 'Say no', hint: 'From the top of the wall. There may be war this summer.', outcome: S => `${rider(S)} laughs out loud. Then the laughing stops, and your archers on the wall are counted, one by one, with a pointed finger, so that everybody can see it. After that the horse is turned round, without a goodbye.`,
        council: { marshal: ["They'll want to know how many we are. If they don't like the number, they'll stay at home.", "It's all noise. Nobody who really means to attack rides up to the gate first.", "Nobody counts archers for fun. They wanted to know what a war would cost them."] } },
      reply: { label: 'Send a dog that bites', hint: 'With a receipt around its neck. There may be war this summer.', effects: [{ rel: 4, house: 'ctx',
      why: 'They haven\'t laughed so much in years.' }, { lords: 3,
      why: 'At last somebody has answered the Varkalds without paying.' }, { gold: -5, why: 'A good dog costs money.' }],
        outcome: S => `The dog bites their steward first, and then both of their captains. ${rider(S)} laughs until the tears come. Now it sleeps on ${rider(S)}'s bed, and whoever asks about your money is told to go and ask the dog.`,
        council: { whisperer: ["They like a rough joke over there. It may help. It isn't a peace treaty.", "They'll take it as an insult, and we'll get that dog back without its head.", "Their castle is cold and dull. Nobody had ever sent them anything funny before."] } },
    } }],
  ['merrow', from('merrow'), {
    title: 'Pay, or your barns may burn', by: 'merrow', name: 'A letter from the Merrow Bank',
    text: (S, c) => `House Merrow owns the bank, and it writes that it is worried about you. ${few(S) ? 'You have so little land left' : 'Your border is so long'}, and there are so few soldiers on it. For ${dues(c)} gold every season it would like to insure you. With the letter comes a drawing of your barns, on fire. It is only an example.\nYou understand very well what they mean. If you don't pay, hired soldiers may come this summer and make the drawing come true.`,
    a: {
      pay: { label: 'Take the insurance', hint: 'Every season, for two years. For that long there will be peace.', outcome: S => `The contract has a seal as big as a saucer. You are insured against fire, floods and ${away(S) ? 'dragons' : 'Baron Ulric'}. {chancellor}, your chancellor, turns it over. On the back, in very small letters, it says that you aren't insured against Merrow.`,
        council: { chancellor: ["They'll leave us alone, as long as the money comes. I'll read the back of the contract, too.", "It's a fair price, and then we'll be safe from everybody.", "Whoever writes a contract like that makes sure to leave one name out of it."] } },
      no: { label: 'Refuse politely', hint: 'You keep the gold. There may be war this summer.', outcome: `They understand completely, they write. They would only like to have the drawing back, when you have finished with it. They may need it later, to compare.`,
        council: { marshal: ["They won't be angry. They'll put us on a list, and in summer they'll read it.", "They're bankers. None of them has ever held a torch in his hand.", "Bankers pay other people to hold the torch. They had already paid somebody to draw it."] } },
      reply: { label: 'Offer to insure them', hint: 'Their harbour is built of wood. You would send a drawing, and no gold.', effects: [{ dread: 5 }, { lords: 5,
      why: 'All of them want a copy of that drawing.' }, { rel: -8, house: 'ctx',
      why: 'They have put buckets of water on every roof.' }],
        outcome: `Your drawing shows their harbour, Heron's Quay, in flames. The smoke is beautiful. At an upper window stands a small figure with an account book. For ten days you hear nothing. Then a letter comes. They offer you a discount.`,
        council: { whisperer: ["It will frighten them, and they won't forgive us for it.", "They'll laugh about it, and then they'll want to be friends.", "Their whole harbour is built of wood. Until then they had thought that only they could draw."] } },
    } }],
  ['dravane', from('dravane'), {
    title: 'The Queen asks for money', by: 'dravane', name: 'A letter from Queen Seraphine',
    text: (S, c) => `Queen Seraphine of Dravane, who has the last dragon and the biggest army, has written to you herself. ` + (flag(S, 'dragon_used') || flag(S, 'dragon_burned')
    ? `"I have to ask you for ${dues(c)} gold every season. My treasurer had put in a sentence about my dragon. I have taken it out. You know what it said."\nYou have both seen what the dragon can do to a town. Where the sentence was, there is a hole in the paper. If you refuse, her army may come this summer.`
    : `"I have to ask you for ${dues(c)} gold every season. I'm supposed to sound as if I might burn something. Please imagine that I did. My treasurer is reading this over my shoulder. He wants me to say that the dragon eats two oxen a day. It's three."\nYou have to smile. But if you refuse, her army may come this summer.`),
    a: {
      pay: { label: 'Send the money', hint: 'Every season, for two years. For that long there will be peace.', outcome: `The receipt is in the treasurer's handwriting, with the date and the weight of the gold. At the very bottom there is one more line, small, in Queen Seraphine's own hand: "I had hoped that you wouldn't."`,
        council: { chancellor: ["We'll have peace with the strongest army in the land. She won't admire us for it.", "She'll be grateful. She sounds like somebody who needs a friend.", "She had been told to write that letter. She'd have liked to see somebody say no to it."] } },
      no: { label: 'Write back: no', hint: 'One word. There may be war this summer.', outcome: `Her answer comes within a week. "Thank you," writes Queen Seraphine. "My treasurer is very upset. He has gone to count my spears."`,
        council: { marshal: ["She'll respect it. That doesn't mean that her soldiers will stay at home.", "She doesn't want to fight us. If we say no, that will be the end of it.", "She isn't alone in that castle. Her treasurer can count spears as well as gold."] } },
      reply: { label: 'Send her dragon an ox', hint: 'One, with a ribbon on, and no gold. There may be war this summer.', effects: [{ rel: 10, house: 'ctx' }, { gold: -10 }, { lords: -2,
      why: 'They don\'t think that an ox is an answer.' }],
        outcome: `After a month Queen Seraphine writes again. The dragon won't eat your ox. The ox walks behind him all day, and at night they sleep side by side. Now she has to feed both of them. Her treasurer has gone to bed with a headache.`,
        council: { whisperer: ["She'll laugh, and I think that she needs it. The treasurer won't.", "She'll be insulted. Nobody makes fun of a queen who has a dragon.", "Everybody else writes to her on their knees. Nobody had ever sent her dragon a present."] } },
    } }],
  ['sarn', from('sarn'), {
    title: 'Sixteen pages from the holy city', by: 'sarn', name: 'A letter from the Luminary of Sarn',
    text: (S, c) => `The Luminary of Sarn, the holy man who heals with fire, has sent you sixteen pages. They begin with the first fire in the world, which asked people for nothing. On page three the fire asks for candles, and on page eight for a new roof.\nOn page twelve it asks you for ${dues(c)} gold every season, because you have never said thank you. On the last page he mentions that his army may come this summer.`,
    a: {
      pay: { label: 'Pay what he asks', hint: 'Every season, for two years. For that long there will be peace.', outcome: `The Luminary gives all of it away at his own gate, the same afternoon, to whoever is standing there. The captain of his army has written to you as well. He asks if you could send the next payment straight to him.`,
        council: { chancellor: ["His army will go round us. Where the gold will go, I wouldn't like to say.", "It will pay for a fine new roof, and our own priests will be proud of us.", "There was no roof. He had given everything to the poor before evening, and his captain was furious."] } },
      no: { label: 'Write that you are too busy', hint: 'A polite no. There may be war this summer.', line: "Sixteen pages, and his army comes up only in the last line. It isn't ready yet.", outcome: `On Sundays they now ring the bells for you in the holy city. They pray for you by name, as they do for the sick. You get kind letters from strangers, and one of them has sent you a bottle of medicine.`,
        council: { warden: ["They won't curse you. They'll pray for you, out loud, so that everybody hears it.", "He'll curse you in front of the whole city, child, and our own priests will join in.", "The Luminary never gets angry. He is sorry for people, and he does it in public."] } },
      reply: { label: 'Send sixteen pages back', hint: 'About roofs, mostly. You pay nothing. There may be war this summer.', line: "He loves a long letter. While he's reading ours, he isn't writing orders.", effects: [{ keepers: 5,
      why: 'At last somebody has answered the holy city in its own language.' }, { rel: 5, house: 'ctx' }, { lords: -3, why: 'They read two of the sixteen pages.' }],
        outcome: `The Luminary reads it standing up, to the very end, and reads parts of it aloud to his cook. He marks two places where he thinks that you are wrong, and one where he was. He doesn't mention the money again. His captain does.`,
        council: { warden: ["He'll enjoy it. I don't think that anybody has argued with him in twenty years.", "He'll find the first mistake, child, and then he'll stop reading.", "Everybody who writes to him wants to be healed. You had only wanted to disagree."] } },
    } }],
  ['hollin', from('hollin'), {
    title: 'A letter on a piece of bark', by: 'petitioner', name: 'A man of the forest people',
    text: (S, c) => `{leader} rules the forest people, who say little and mean all of it. The letter has been scratched into a piece of bark: "You cut our trees. ${dues(c)} gold, every season." {chancellor}, your chancellor, has turned it over to look for more.\nYour people did cut those trees. The man who brought the letter is waiting, one hand on a wooden pillar, as if it were a horse. If you refuse, more may come this summer.`,
    a: {
      pay: { label: 'Pay for the trees', hint: 'Every season, for two years. For that long there will be peace.', outcome: `After a month the receipt comes, on a piece of bark. It says "Yes." There is a small leaf beside it, which {chancellor} takes for a signature.`,
        council: { chancellor: ["They'll leave us in peace. They don't say much, but they mean what they say.", "They'll throw the gold at our feet. People like that don't want money, they want to quarrel.", "They had written down what they wanted, and it was gold. In the forest that is the whole letter."] } },
      no: { label: 'Say that they were your trees', hint: 'It depends on where you draw the line. There may be war this summer.', outcome: `You send them a long and very reasonable letter, with a map. A week later a cart driver sees it again at the edge of the forest. It is hanging on an oak tree, and an arrow is holding it there.`,
        council: { marshal: ["They'll answer. But I don't think that they'll write.", "They'll look at the map, and then they'll see that we're right.", "They have no maps. They know every one of those trees by itself."] } },
      reply: { label: 'Offer to plant new ones', hint: 'You write: "Then help me plant some." You pay nothing. There may be war.', effects: [{ rel: 12, house: 'ctx' }, { mat: -12, scale: true }, { lords: -3,
      why: 'They saw you on your knees in the mud, with a spade.' }],
        outcome: `{leader} comes in person, with a spade and two hundred young trees in wet sacks. For three days you plant them side by side, without a word. On the last evening one of yours is pulled out of the ground and planted again. "Deeper," says {leader}.`,
        council: { whisperer: ["Somebody will come, and it won't be a soldier. That's the kind of answer that they understand.", "They'll think that we're making fun of them. Who plants a tree instead of paying for it?", "They had wanted their trees back. They had only asked for gold because nobody had ever offered to plant one."] } },
    } }],
  ['lanternford', from('lanternford'), {
    title: 'They have voted for your money', by: 'lanternford', name: 'A letter from Lanternford',
    text: (S, c) => `The free city of Lanternford votes on everything. Last week it voted that you must pay ${dues(c)} gold every season for the road to its gates. It was decided by a single vote. They have sent you all the speeches, ninety pages of them.\nOne of them, Alderman Fisk, spoke for you for an hour. He said that you seemed to be doing your best. If you refuse, they may vote to send their soldiers this summer.`,
    a: {
      pay: { label: 'Pay for the road', hint: 'Every season, for two years. For that long there will be peace.', outcome: `They vote to thank you, and it is decided by a single vote again. Both times the same man made up his mind last. {whisperer}, your spy, has found out his name, in case you ever need him.`,
        council: { chancellor: ["They'll thank us by vote, and then they'll leave us alone.", "Next month they'll vote again, and then it will be twice as much.", "They had talked about it for a whole week. Nobody in Lanternford wanted to start again."] } },
      no: { label: 'Send it back unread', hint: 'Then they must vote on what to do. There may be war this summer.', outcome: `For a whole day they debate whether you haven't read it, or only haven't answered it. Then they vote to be insulted. Alderman Fisk asks them to write down that he, personally, isn't.`,
        council: { marshal: ["They'll be insulted, as soon as they've agreed on it. That will take them a while.", "A city that has been insulted doesn't wait. They'll march this week.", "First everybody in Lanternford had to say something about it."] } },
      reply: { label: 'Use their own rules', hint: 'Page sixty-one: whoever owns the road may object. You pay nothing for now.', line: "They love their rules more than their money, {grace}. And there's a good one on page sixty-one.", effects: [{ rel: 9, house: 'ctx' }, { gold: 15, scale: true }, { lords: -3,
      why: 'They say that a ruler doesn\'t argue with a town about its rules.' }],
        outcome: `A committee from Lanternford rides out to inspect the road, and its wagon breaks down in a hole. They cancel the bill, for now. Then they vote to give you a wheelbarrow, and some money for gravel.`,
        council: { chancellor: ["They can't refuse. They'd rather lose money than break one of their own rules.", "They'll vote us down in five minutes. We have no friends in that city.", "Before they could vote on that road, they had to go and look at it. It is a terrible road."] } },
    } }],
  ['stonekin', from('stonekin'), {
    title: 'Two miners who won\'t say why', by: 'stonekin', name: 'Two of the Stonekin',
    text: (S, c) => `Two of the Stonekin, the miners from the mountains, walked into your hall on Tuesday with their own stools. They sat down and said: "${dues(c)} gold, every season." They haven't said a word since. Today is Friday.\n{chancellor}, your chancellor, asked them what the money is for. They thought about it for an hour. "You know," said the older one. You don't. If they go home with nothing, others may come this summer, with hammers.`,
    a: {
      pay: { label: 'Pay, and don\'t ask', hint: 'Every season, for two years. For that long there will be peace.', outcome: `They stand up, both at the same moment. The older one lays his hand on your head, as if he wanted to see whether the crown sits straight. Then they take their stools and go home.`,
        council: { chancellor: ["They'll go home in peace, and we'll never find out what it was for.", "When they've been paid, they'll tell us. Nobody takes money without saying what it's for.", "They had already told you. They thought that you knew."] } },
      no: { label: 'Tell them that you don\'t know', hint: 'It is the truth. They would go home without gold. There may be war.', outcome: `The younger one takes a hammer and a chisel out of his coat. He kneels down and cuts a short line into your floor, beside a great many other short lines. You had always thought that it was a pattern.`,
        council: { marshal: ["They won't shout. They'll remember it, and that's worse.", "They'll smash something. Why else would they have brought hammers?", "They hadn't come to break anything. They keep their accounts in your floor, and it's an old account."] } },
      reply: { label: 'Sit down opposite them', hint: 'On a stool of your own, without a word. You pay nothing.', effects: [{ rel: 10, house: 'ctx',
      why: 'You can sit still. They don\'t meet many people who can.' }, { lords: -2,
      why: 'For three days they couldn\'t get a word out of you.' }, { honor: 2 }],
        outcome: `It lasts until Sunday night. Then the older one stands up, lays a small grey stone in your hand and closes your fingers over it. They go home without any gold. {chancellor} keeps the stone on the desk. Nobody knows if you won.`,
        council: { whisperer: ["If you can keep quiet for long enough, they may begin to respect you.", "They have sat there for four days. You'll fall off that stool before they even blink.", "They had seen many rulers in that hall. Not one of them had ever sat down with them."] } },
    }, scene: 'hall' }],
  ['fens', from('fens'), {
    title: 'The price of not being robbed', by: 'fens', name: 'A letter from Cutter Maud',
    text: (S, c) => `Cutter Maud, the queen of the marsh robbers, has sent you a price list. Not to be robbed at all costs ${dues(c)} gold every season. Not to be robbed on Sundays costs five. For ten she will rob you, but she'll knock first. For fifteen she will rob your neighbours, and you may watch.\n"We are a family business," it says at the bottom. Whoever buys nothing may see her boats this summer.`,
    a: {
      pay: { label: 'Pay not to be robbed', hint: 'Every season, for two years. For that long there will be peace.', outcome: `You get a certificate with eels painted all around it. {chancellor}, your chancellor, wants to put it away in a drawer. But Cook says that it belongs on the door to the river, on the outside, where the robbers can read it.`,
        council: { chancellor: ["She'll keep her word. I have compared the numbers, and she costs less than being robbed.", "She's a thief. She'll take the gold, and then she'll come for the rest.", "She sells that promise all along the river. If she broke it once, nobody would ever buy it again."] } },
      no: { label: 'Buy nothing', hint: 'You keep the gold. There may be war this summer.', outcome: `Her answer comes with a small parcel. "As you like, love," writes Cutter Maud. In the parcel is your own royal seal. You hadn't even noticed that it was gone.`,
        council: { marshal: ["She'll want to show us how easy it would be.", "She only robs people who are afraid of her. She'll look for somebody else.", "She didn't want to know if you were afraid. She wanted to show you that she had already been here."] } },
      reply: { label: 'Pay her to rob the bank', hint: 'Fifteen gold. Heron\'s Quay, the harbour of the Merrow Bank, is next door.', effects: [{ gold: -15 }, { rel: 8, house: 'ctx', why: 'You are a customer now.' }, { rel: -7, house: 'merrow', why: 'They wonder who paid for it.' }, { gold: 20, scale: true }],
        outcome: `On Thursday she robs Heron's Quay, the bank's harbour. She had kept a place in the boat for you, but you don't go. The next morning a bag of silver stands on your steps by the river, with a label tied to it: "Your share."`,
        council: { whisperer: ["She'll do it well, and she'll send us something. At the bank they'll wonder who paid for it.", "She won't dare. There are a hundred guards in that harbour, and a chain across the water.", "She had been there so often that she knew the guards by name."] } },
    } }],
  // whoever has asked before has no joke left. Flag asked_<house> is set by every answer
  ['again', (S, c) => asked(S, c.h) || standsIn(S, c.h), {
    title: (S, c) => (asked(S, c.h) ? 'They want money again' : 'They want money'), by: 'herald', name: 'The messenger',
    text: (S, c) => `A messenger from {h} is standing at your gate. ` + (!asked(S, c.h) ? `They have never asked you for money before.` : paidBefore(S, c) ? `You have paid them once before. It bought you two years of peace, and now those are over.` : `They have asked you for money once before, and got nothing.`) +
      `\n` + (asked(S, c.h) ? `This time there is no joke, and no long letter. ` : ``) + `He holds up a page with a number on it: ${dues(c)} gold, every season. If you refuse, an army may come this summer. His horse has already found your water trough. By now it knows the way.`,
    a: {
      pay: { label: 'Pay the number on the page', hint: 'Every season, for two years. For that long there will be peace.', outcome: `He turns the page round. On the back there is already a receipt, with the date and your name. "They said that you would," says the messenger. He seems sorry about it. He waters his horse a second time, so that he doesn't have to look at you.`,
        council: { chancellor: ["It's a fair bargain: two years of peace. And our lords will grumble again.", "If we pay again, they'll be back next year and want twice as much.", "It said \"two years\" on the receipt. A neighbour who can still pay is worth more than a ruined one."] } },
      no: { label: 'Tell him no', hint: 'You keep the gold. There may be war this summer.', outcome: `He nods, and crosses out the number. Below it there is a second line, already written. He reads it twice, and then he folds the page up. "I'm not supposed to read you that one," he says. "But I would mend that gate, {grace}, if I were you."`,
        council: { marshal: ["They have counted our soldiers by now. If they like the number, they'll come.", "They only want to see if we're still afraid. Nothing will come of it.", "There was a second line on that page, for the case that you said no."] } },
      reply: { label: 'Ask him in for supper', hint: 'He must have seen their army. You pay nothing. There may be war.', effects: [{ fort: 1, p: 'border', why: 'You know now which road they would take.' }, { mat: -10, scale: true, why: 'Forty men dig and build there for two months.' }],
        outcome: `He eats two bowls of soup, and talks about his daughters. Then, as if it didn't matter, he mentions the road on which he met so many wagons with ladders. In the morning he thanks Cook for the soup, and looks at you for a little too long.`,
        council: { whisperer: ["He's cold, and nobody ever asks him in. After the soup he'll tell us more than he should.", "He won't say a word. At home they would hang him for it.", "He had two daughters, and they lived close to that road. He didn't want a war either."] } },
    }, scene: 'hall' }],
]);

// ---------------------------------------------------------------------------------------- the river
const raids = S => again(S, 'raids');
faced({
  id: 'reavers', kind: 'house', fired: 'engine', once: false, cooldown: 3, scene: 'harbour', when: (S, c) => !c || !c.p || S.prov[c.p].owner === 'player',
  options: [
    { id: 'let' },
    { id: 'fight', advocate: 'marshal', effects: [{ do: 'roll', odds: 0.6, win: 'landing_won', lose: 'landing_lost', why: 'If you win, she goes home with nothing, and you may keep her boats. If you lose, they take the grain, and the landing too.' }] },
    { id: 'talk', advocate: 'whisperer' },
  ],
}, 'raids', [
  ['first', S => raids(S) === 0, {
    title: 'The marsh robbers are here', by: 'fens',
    text: `Cutter Maud, the queen of the marsh robbers, has come up the river to {p} with her flat boats. Her people are carrying the grain out of your barn. They have already taken the door. She is standing on the riverbank with a list, in a very good mood.\n"You're the new one!" she shouts. "We did your father every autumn. In the end he used to leave it outside for us. That saved him the locks."`,
    a: {
      let: { label: 'Let her take it', hint: 'She takes about as much as the rats do. She\'ll be back, though.', effects: [{ grain: -8, scale: true }, { gold: -10, scale: true, why: 'A few other things went into the boats as well.' }, { rel: 4, house: 'fens',
      why: 'She likes people who don\'t make trouble.' }],
        outcome: `By noon they are done. The door doesn't fit into any of the boats, so Maud leaves it there. On it she has written in chalk everything that she took. At the end it says: "Two hams are missing as well. That wasn't us. Ask your cook."`,
        council: { chancellor: ["She'll take what she always takes, and not one sack more. And she'll be back next time.", "If we let her take one sack, she'll empty the barn down to the floor.", "Nobody kills a hen that lays every autumn. She had lived off your father for thirty years."] } },
      fight: { label: 'Fight her on the riverbank', hint: 'In mud up to the knee. Her people were born in it.', outcome: `The captain lines up your soldiers on the riverbank. It is a good, straight line. Then it begins to sink into the mud, slowly, from the left.`,
        council: { marshal: ["Our chances are good, while their hands are full. But my men have never fought in mud.", "They're thieves with a sack in each hand. They'll run as soon as they see us.", "Nobody runs in mud up to the knee. They put down their sacks and waited for you."] } },
      talk: { label: 'Invite her to breakfast', hint: 'You lose a little grain. She knows every barn and harbour on the river.', effects: [{ grain: -6 }, { rel: 14, house: 'fens', why: 'Nobody had ever asked her in before.' }, { lords: -5,
      why: 'They say that a ruler doesn\'t have breakfast with thieves.' }],
        outcome: `She eats for three people. She tells you what the bank has in its harbour this year, where they keep it, and which guard drinks. When she has gone, you count the silver, and it is all there. At dinner you notice that her chair is missing.`,
        council: { whisperer: ["She robs everybody, so she knows everything. She'll tell us more than my people can.", "She'll eat our food, tell us nothing and take the spoons.", "She likes to talk, and nobody had ever offered her a chair. So she told you everything, and took the chair."] } },
    } }],
  ['second', S => raids(S) === 1, {
    title: 'The robber wants to complain', by: 'fens',
    text: S => `Cutter Maud, the queen of the marsh robbers, has come back to {p} to complain. The barley that she stole from you last time was damp. One of the hams was mostly bone. She has brought it with her in a sack, so that you can see for yourself.\n` +
    (chose(S, 'reavers') === 'talk' ? `She had thought that you were friends, she says. ` : chose(S, 'reavers') === 'fight' ? `People were hurt for that ham, she says. ` : `You were so nice about it last time, and she hates to say anything. `) +
    `But this year she expects something better. Behind her, all her boats are waiting, and they are empty.`,
    a: {
      let: { label: 'Give her the good barley', hint: 'It is at the back of the barn. You had been saving it.', effects: [{ grain: -8, scale: true }, { gold: -10, scale: true, why: 'The new floor isn\'t cheap.' }, { rel: 5, house: 'fens',
      why: 'At last she has found a barn with good barley.' }],
        outcome: `She bites on a grain and nods, and they load the boats. On her way out she explains to your steward what is wrong with his barn: the floor has to slope, so that the water runs off. He is furious. By spring he has built it, and since then you haven't had one damp sack.`,
        council: { chancellor: ["It will cost us our best barley. But she'll go home happy, and nobody will be hurt.", "Give her the good barley, and she'll know that we have more. She'll tear up the floor for it.", "She's a thief, but she's proud of her work. She took what she had asked for, and not a grain more."] } },
      fight: { label: 'Fight her on the riverbank', hint: 'She has brought more people. She thought that you might want to fight.', outcome: `Maud blows a whistle, and nothing happens. She swears, shakes the water out of it and blows again. This time the reeds begin to move, all along the river. Behind every one of them stands a robber.`,
        council: { marshal: ["We have planks for the mud now. But she'll have thought of something, too.", "We know her tricks now, and we have planks for the mud. She can't surprise us again.", "Her boats were empty. You hadn't asked yourself where the people were."] } },
      talk: { label: 'Argue with her about the ham', hint: 'It was a good ham. You remember it well.', effects: [{ grain: -10, scale: true }, { gold: 20, scale: true }, { rel: 7, house: 'fens',
      why: 'She hasn\'t had such a good argument in years.' }, { lords: -4,
      why: 'They say that a ruler doesn\'t quarrel about a ham.' }],
        outcome: `Both sides sit down on the riverbank to listen. In the end you admit that the ham was bad, and she admits that the barley was good. She even pays you for it. Her boats are already far down the river when you hear her voice: "Wait a minute."`,
        council: { whisperer: ["She loves to argue. If you're good at it, she'll forget what she came for.", "Nobody argues with Cutter Maud. She'll take the barley, the ham and your hat.", "Nobody had ever tried. She enjoyed it so much that she paid for it."] } },
    } }],
  ['third', S => raids(S) === 2, {
    title: 'Her granddaughter\'s first raid', by: 'fens',
    text: `Cutter Maud, the queen of the marsh robbers, is back in {p}. This time she is leading a little girl by the hand. "This is my granddaughter Sal," she says. "She's seven. It's her first robbery." The others have to wait in the boats.\nSal walks up the riverbank with a sack. She points at your horse. "Not the horse, love," says Maud. "You start with a chicken." Sal doesn't want a chicken. They all look at you.`,
    a: {
      let: { label: 'Let Sal choose something', hint: 'Meanwhile the others will carry away your wheat.', effects: [{ grain: -8, scale: true }, { gold: -10, scale: true, why: 'The weathercock was golden.' }, { rel: 8, house: 'fens' }, { commons: 2,
      why: 'They tell it in every inn along the river.' }],
        outcome: `Sal walks around everything twice. Then she points up at the roof. She wants the golden weathercock. In three hundred years no thief had ever thought of it. Six men need an hour to get it down. Maud has to turn away. "Just like her mother," she says.`,
        council: { chancellor: ["It will cost us something that we haven't thought of. At that age they don't want wheat.", "She's seven. She'll take an apple, and we'll be rid of them cheaply.", "She was Cutter Maud's granddaughter. She looked at the roof, because nobody was guarding it."] } },
      fight: { label: 'Attack while they sit in the boats', hint: 'In front of Sal. She is seven.', outcome: `Maud puts two fingers into her mouth and whistles. Somebody lifts Sal up, and she is passed from hand to hand, over the heads of thirty robbers, back to the last boat. She is still holding her sack. She keeps her eyes wide open, so that she won't miss anything.`,
        council: { marshal: ["They're all sitting down, so our chances are good. They'll get the girl out first.", "They won't fight in front of the girl. They'll simply go home.", "In that family you learn early. They gave her the seat with the best view."] } },
      talk: { label: 'Give her the chicken, with a bow', hint: 'As a present. She is supposed to steal it.', effects: [{ grain: -5 }, { rel: 14, house: 'fens',
      why: 'The old woman was touched, whatever Sal says.' }, { lords: -4,
      why: 'They saw you bow to a thief, and a very small one.' }, { honor: 2 }],
        outcome: `Sal puts the chicken down again. If it is a present, she says, it doesn't count. Her lip begins to tremble. Maud takes you by the arm and leads you behind the barn. "Now you've spoiled it for her," she says. But they take only a few sacks.`,
        council: { whisperer: ["The old woman will be touched. I'm not so sure about the girl.", "The girl will be so happy that she'll never forget you.", "She had come to steal something. You can't steal a present."] } },
    } }],
  ['fourth', S => raids(S) > 2, {
    title: 'The robbers need your help', by: 'fens',
    text: `Cutter Maud, the queen of the marsh robbers, hasn't come to rob you this year. She has robbed the harbour of the Merrow Bank, and it went too well. Her boats are so heavy that they are stuck in the mud at {p}.\nThey are full of wool, wheat and one big clock. Beside it sits a gentleman in a nightshirt, a clerk of the bank. The bank's ships are looking for them. "Will you help me?" asks Maud.`,
    a: {
      let: { label: 'Hide it all in your barn', hint: 'Until spring. The bank will ask, and you would have to lie.', effects: [{ rel: 12, house: 'fens',
      why: 'You hid her boats when nobody else would.' }, { rel: -8, house: 'merrow',
      why: 'They don\'t believe you, but they can\'t prove it.' }, { grain: 10, scale: true }, { honor: -3 }],
        outcome: `In spring she comes back for it, and for your trouble she leaves you some of the wheat, and the clock. She has forgotten the gentleman in the nightshirt. All winter he has been doing your accounts in the barn, and he would rather not go home.`,
        council: { chancellor: ["She'll pay us something for it. The bank will suspect us, and it'll be right.", "She'll never come back for it. By spring it will all be ours.", "She never forgets what is hers. She had only forgotten the gentleman, and he was the bank's."] } },
      fight: { label: 'Take it all away from her', hint: 'Her boats are stuck. Her people can still fight.', outcome: `Cutter Maud shakes her head. That isn't very neighbourly, she says. She hands the clock to the gentleman in the nightshirt and asks him to hold it for a minute. Then she takes off her rings, one by one, and picks up an oar.`,
        council: { marshal: ["They can't get away this time. So they'll have to fight, and they know it.", "They can't get away this time. So they'll give up without a fight.", "People who can't run away don't give up. They take off their rings."] } },
      talk: { label: 'Buy it from her cheaply', hint: 'The bank\'s name is on everything. It comes off with lemon juice.', line: "She's in a hurry, {grace}, and people in a hurry don't count very well.", effects: [{ gold: -35, scale: true }, { grain: 22, scale: true, sure: true }, { mat: 18, scale: true, sure: true }, { rel: -14, house: 'merrow', why: 'They know where their wool is.' }],
        outcome: `She gives you the gentleman for nothing. On Thursday you send him home, in a clean shirt. On Monday there is a letter from Lady Ysolde, who owns the bank. She has heard that you have some new wool, she writes. She asks if the clock keeps good time.`,
        council: { chancellor: ["It's a very good price. But somebody over there will recognize that wool.", "It's a very good price. When the names are off, nobody can prove anything.", "You had sent the gentleman home. He had been sitting on that wool for two days."] } },
    } }],
]);
decision({
  id: 'landing_won', kind: 'chain', title: 'Cutter Maud is your prisoner', scene: 'harbour', speaker: 'fens', urgent: true,
  text: `You have beaten the marsh robbers at the river. Three of their boats got away. But their queen, Cutter Maud, is sitting on a sack of your wheat with her hands tied. "That's one to you," she says, out of breath. "If you're going to hang me, say so now. I left some soup on the stove."\nYou would like to. But then every robber in the marsh would come for your barns, with torches.`,
  options: [
    { id: 'bill', label: 'Send her home with a bill', hint: 'For every autumn in which she robbed you and your father.',
      effects: [{ gold: 30, scale: true }, { rel: 6, house: 'fens', why: 'You let her go home to her soup.' }, { lords: -4, why: 'They had wanted to see her hang.' }],
      advocate: 'chancellor', outcome: `She goes through it line by line, with her thumb. She doesn't agree about one goose. Then she pays, on the spot, out of a purse that she has had with her all the time. Your grandmother's initials are on the purse.`,
      council: { chancellor: ["She'll argue about every line. And then I think that she'll really pay.", "A bill? She'll light her stove with it, and she'll laugh about us for a year.", "She had lost a fair fight, and she pays when she has lost. Besides, most of it was your own money."] } },
    { id: 'boats', label: 'Keep her boats', hint: 'She would have to walk home, through the marsh.',
      effects: [{ mat: 20, scale: true }, { dread: 4 }, { rel: -10, house: 'fens', why: 'Nobody has ever made her walk before.' }],
      advocate: 'marshal', outcome: `She walks home along the riverbank with her skirts tied up, and she sings. You have the boats pulled into your yard and turned over, for the wood. On the bottom of every one of them somebody else's name is painted.`,
      council: { marshal: ["She'll be angry. And she'll be back, as soon as she has found some new boats.", "Without boats she's only an old woman. They'll choose another queen before she gets home.", "She had stolen every one of those boats. In the marsh they knew that she would steal some new ones."] } },
  ],
});
decision({
  id: 'landing_lost', kind: 'chain', title: 'They have stolen your pier', scene: 'harbour', speaker: 'marshal', urgent: true,
  text: `Your soldiers have lost the fight at the river. Cutter Maud, the queen of the marsh robbers, has taken your grain. Then she took the whole pier as well: the posts, the planks, the bell, and the bench where the old men used to sit.\n{marshal}, your marshal, found the captain standing in the river up to his chest, still facing forward. Most of his men came home, some of them without trousers. Without a pier no boat can land.`,
  options: [
    { id: 'write', label: 'Build a new one', hint: 'Higher up the river, with a gate on it.',
      effects: [{ grain: -10, scale: true, done: true }, { loseMen: 0.03, done: true, why: 'Some of them never came back from the river.' }, { gold: -20, scale: true }],
      outcome: `It is finished in two months. On the first morning there is a parcel on it, wrapped in sailcloth. In it are your soldiers' trousers. They have been washed and ironed, and let out a little at the back.`,
      council: { marshal: ["In two months we'll have a better one. And she'll come to look at it.", "With a gate like that she'll never set foot on it again.", "The gate was on the side of the land. She had come by water, as she always does."] } },
    { id: 'ask', label: 'Ask her to give it back', hint: 'You would have to go into the marsh yourself.',
      effects: [{ grain: -10, scale: true, done: true }, { loseMen: 0.03, done: true, why: 'Some of them never came back from the river.' }, { lords: -4, why: 'They have heard where you had supper.' }, { rel: 9, house: 'fens',
      why: 'You came in person, and you stayed for supper.' }],
      advocate: 'whisperer', outcome: `The pier stands in front of her house now. She is sitting on the old men's bench, and she moves over. You can have it back, she says, but it has such a nice view. You stay for supper. In the morning her people float it home, bell and all.`,
      council: { whisperer: ["She likes people who come and ask. Hardly anybody has the courage.", "She'll keep you as well, and send us a price.", "In all those years nobody had ever come to visit her."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the handcart
decision({
  id: 'liora_leaves', kind: 'story', title: 'Your sister is leaving you', scene: 'dawn', speaker: 'liora', order: 5, urgent: true,
  trigger: S => S.t >= 8 && S.t <= 26 && home(S) && S.estates.commons < 30 && S.dread >= 55 && !late(S),
  text: `At three in the morning your sister Liora is pushing a cart across your yard, with everything that she owns. "A woman wouldn't let me hold her baby today," she says. "Because of whose sister I am." Your people are afraid of you, and they hate you for it.\nLiora is going to the villages in the north. If they rise against you, she will be with them. She has written you a letter. It says "Dear", and stops.`,
  options: [
    { id: 'gate', label: 'Open the gate for her', hint: 'It is heavy, and she can\'t do it alone. Then she will be gone.',
      effects: [{ liora: 'rebel' }, { commons: 4,
      why: 'They hear that you let her go in peace.' }, { lords: -3,
      why: 'They say that you can\'t even keep your own sister.' }], hidden: [{ flag: 'liora_left', v: 'gate' }, { inc: 'bond' }],
      outcome: `You lift the gate, and she pushes the cart through. "Don't help me," says Liora. You hear the wheel all the way down to the bridge. There it stops. You stand with your hand on the gate and wait. Then it squeaks again. She had only changed hands.` },
    { id: 'right', label: 'Tell her that she is right', hint: 'You both know it. But you aren\'t going to change anything.',
      effects: [{ liora: 'rebel' }, { honor: 4 }, { dread: -4 }], hidden: [{ flag: 'liora_left', v: 'right' }],
      outcome: `Liora nods. "I know that I'm right," she says. "I'm always right. It's horrible. Just once I wanted you to be right." She hits you on the arm, hard, as she has done all her life. This time she doesn't laugh. Then she pushes the cart through the gate.` },
    { id: 'terms', label: 'Ask what would make her stay', hint: 'More bread, lower taxes, fewer people in jail. She wants it in writing.',
      effects: [{ do: 'hold', k: 'laws', for: 4 }, { commons: 12 }, { dread: -12 }, { lords: -9,
      why: 'They will have to pay for the bread and the low taxes.' }], hidden: [{ flag: 'liora_terms' }, { inc: 'bond' }],
      outcome: `She writes it on the back of the letter, against the side of the cart: bread, taxes, the jail. It is for one year, and you sign. "If you break it, I won't take a cart next time," says Liora. "I'll run." You carry her onions back into the kitchen.` },
    { id: 'order', label: 'Order her to stay', hint: 'You are the {ruler}. Everybody else obeys you.',
      effects: [{ liora: 'rebel' }, { dread: 4 }, { commons: -5,
      why: 'They hear how you spoke to your own sister.' }], hidden: [{ flag: 'liora_left', v: 'order' }],
      outcome: `Liora puts the cart down. "Or what?" she says. "Go on. You know what you do to people who don't obey. Say it to me." She waits, and Liora has never waited for anything. You can't say it. She picks up the handles and goes.` },
  ],
});
decision({
  id: 'liora_comes_back', kind: 'story', title: 'Your sister is in the kitchen', scene: 'kitchen', speaker: 'liora', order: 5, urgent: true,
  trigger: S => !!(S.liora && S.liora.role === 'rebel') && !!flag(S, 'liora_left') && !flag(S, 'chose_fire') && S.estates.commons >= 45 && S.t - seen(S, 'liora_leaves') >= 3 && !late(S),
  text: `Your sister Liora left you because your people hated you and were afraid of you. No mother would let her hold a baby any more. Tonight she is sitting in your kitchen, in her coat, eating a pie. "I'm not back," she says.\nOn her way through the town a woman gave her a baby to hold, while she looked for her key. "I asked if she knew whose sister I am," says Liora. "She only said: Mind his head."`,
  options: [
    { id: 'plate', label: 'Get a fork and sit with her', hint: 'It is a big pie. It was meant for your council.',
      effects: [{ liora: 'court' }, { commons: 6, why: 'The poor are glad that she is back.' }, { grain: -5 }], hidden: [{ flag: 'liora_home', v: 'plate' }, { inc: 'bond' }],
      outcome: `She talks until it gets light. She has helped a calf to be born. A priest has bitten her. She was wrong about onions. "You look terrible," says Liora. "Has nobody been rude to you?" Then she takes off her coat.` },
    { id: 'note', label: 'Show her the letter', hint: 'It says "Dear", and nothing else. You have kept it in your pocket.',
      effects: [{ liora: 'court' }, { honor: 4 }, { commons: 3, why: 'The poor are glad that she is back.' }], hidden: [{ flag: 'liora_home', v: 'note' }, { inc: 'bond' }],
      outcome: `It doesn't take her long to read it. She pulls a pencil out of her hair and writes the rest, with one arm around the paper. She needs the back of it, too. You may not read it until she is dead, she says. Then she takes off her coat.` },
    { id: 'ask', label: 'Ask how long she will stay', hint: 'She has always told you the truth.',
      effects: [{ liora: 'court' }, { commons: 5, why: 'The poor are glad that she is back.' }, { dread: -4 }, { lords: -2, why: 'They had enjoyed the quiet.' }], hidden: [{ flag: 'liora_home', v: 'ask' }],
      outcome: `Liora thinks about it. "Until you're horrible again," she says. Her cart stands beside the back door, packed, and every day you both have to walk around it. After a month you see that Cook has begun to keep her potatoes in it.` },
  ],
});

// ---------------------------------------------------------------------------------------- second winds
decision({
  id: 'wind_company', kind: 'story', outside: true, title: 'The dead soldiers come home', scene: 'dawn', speaker: 'petitioner', speakerName: 'Sid Sprague, who sells pies', order: 70,
  trigger: S => S.t >= 6 && S.stats.lostT !== undefined && S.t - S.stats.lostT >= 3 && !late(S),      // they have been walking for most of a year
  text: `Two companies of your soldiers never came back from a lost battle. You thought that they were dead, and paid their widows. This morning they all marched in through your gate, very sunburned.\nTheir captain had died on the first day. Next in command was Sid Sprague, who drives the pie cart. He couldn't read the map, and he was ashamed to say so. So they walked until they came to the sea. Two of the widows have married again.`,
  options: [
    { id: 'captain', label: 'Make Sid their captain', hint: 'He got all of them lost. He also brought all of them back.',
      effects: [{ unit: 'spears', n: 2, xp: 2, sure: true }, { lords: -4,
      why: 'They thought that a captain had to be a gentleman.' }], hidden: [{ flag: 'sid_captain' }],
      advocate: 'marshal', outcome: `He accepts, if somebody else tells him which way is left. The men say that they would follow him anywhere, and they have proved it. Now they train every morning around his pie cart, because that is what they are used to.`,
      council: { marshal: ["They'll follow him anywhere. I only hope that somebody else will carry the map.", "No soldier obeys a man who sells pies. By noon they'll be laughing at him.", "He had led them for months, and he hadn't lost one of them. There are captains who can't say that."] } },
    { id: 'home', label: 'Send them home first', hint: 'The widows may keep the money. Not every man will come back.',
      effects: [{ unit: 'spears', n: 1, xp: 2, sure: true, why: 'The rest want to stay with their families.' }, { commons: 9 }, { gold: -10, scale: true, why: 'You pay for the supper.' }],
      advocate: 'warden', outcome: `That evening the whole town is in the street. The two whose wives have married again have supper with the new husbands. One is back with the army by eight. The other stays. There is so much to do with the cows, he says, and he likes the new husband.`,
      council: { warden: ["Most of those doors will fly open. I'm thinking of the two where another man will answer.", "It will be a happy evening in every house, child. What could go wrong?", "Two of the women had married again. Nobody knew what to say, so they all had supper."] } },
    { id: 'money', label: 'Ask the widows for the money back', hint: 'It was paid for dead men, and they are all alive.',
      effects: [{ unit: 'spears', n: 2, xp: 2, sure: true }, { gold: 40, scale: true }, { commons: -5,
      why: 'You sent a bill on the day when their men came home.' }],
      advocate: 'chancellor', outcome: `Most of the women bring it back in the same purse, unopened. One has spent hers on a gravestone, with his name on it and a border of roses. It is good work. Her husband goes to look at it on Sundays, and he has begun to bring flowers.`,
      council: { chancellor: ["We'll get most of it back. Nobody will love us for asking.", "It will all be spent by now. We'll make hundreds of enemies for the price of a cow.", "It was the price of a dead husband. Most of them hadn't been able to touch it."] } },
  ],
});
decision({
  id: 'wind_grain', kind: 'story', outside: true, title: 'The old woman with the barley', scene: 'village', speaker: 'petitioner', speakerName: 'Sibyl Scrope, ninety years old', order: 70,
  trigger: S => S.t >= 6 && (S.stats.hunger || 0) >= 2 && !late(S),
  text: S => (sworn(S, 'vow_shield') || sworn(S, 'vow_shield', 'broken') ? `You promised that nobody would starve. People are starving.` : `Your people are starving.`) + ` Sibyl Scrope, who is ninety, has come to your gate. Her mother died in a famine, and since then Sibyl has bought a sack of barley every month. Her whole house is full of it. "This is the next one, isn't it?" she says.\nYou can have it all. But she has a list of everybody who ever called her mad. They get nothing. Most of her village is on it.`,
  options: [
    { id: 'list', label: 'Accept her list', hint: 'Thousands will eat. Her neighbours won\'t.',
      effects: [{ grain: 45, scale: true, sure: true }, { commons: -3,
      why: 'They saw hungry people being sent home with empty bowls.' }, { honor: -3 }],
      advocate: 'chancellor', outcome: `She stands beside the cart with a pencil and reads out the names. Some of them had only said it once, as children. A man of eighty is sent home with an empty bowl. He was the first who called her mad. He was in love with her then.`,
      council: { chancellor: ["It will feed thousands. In her own village they'll hate her for it, and us as well.", "When she sees them standing there with their bowls, she'll tear up that list.", "They had laughed at her for seventy years. She had written down every one of them."] } },
    { id: 'carts', label: 'Take all of it', hint: 'Then everybody eats. It is her barley, and she only asks one thing.',
      effects: [{ grain: 50, scale: true, sure: true }, { commons: 5,
      why: 'Everybody eats, and nobody asks who is on a list.' }, { honor: -7 }, { dread: 4 }],
      advocate: 'marshal', outcome: `Your soldiers need two days to carry it out. When the last sack is gone, she is sitting on a chair in the middle of a big, empty room with two beautiful windows. She had forgotten about the windows. She asks one of the soldiers what year it is.`,
      council: { marshal: ["She can't stop us. My men will do it, but they won't talk about it at supper.", "She's ninety. She'll be glad to have some room in that house at last.", "She had slept on that barley for seventy years. Without it she didn't know where she was."] } },
    { id: 'me', label: 'Ask to be put on the list', hint: 'You thought that she was mad, too, just now. You would go hungry.',
      effects: [{ grain: 38, scale: true, sure: true }, { commons: 7, why: 'You went hungry with them.' }, { lords: -4,
      why: 'Some of them are on it, and now they have to apologize to her.' }], hidden: [{ flag: 'on_sibyls_list' }],
      outcome: `She looks at you, and writes you down. Her barley is shared out, you get none of it, and she comes to watch. Then her neighbours come, one by one, to say that they are sorry. She crosses them off. She has never had so many visitors.`,
      council: { whisperer: ["If you stand on it, the others won't be too proud to do something about it.", "She'll feel that you're making fun of her, and she'll take her barley home again.", "In seventy years nobody had ever admitted it to her. You were the first."] } },
  ],
});
decision({
  id: 'wind_benches', kind: 'story', title: 'They are laughing behind the door', scene: 'hall', speaker: 'none', order: 70,
  trigger: S => S.t >= 6 && S.estates.commons < 40 && S.estates.lords < 40 && S.estates.keepers < 40 && !late(S),
  text: `Your people, your lords and your priests have all had enough of you. Each of them has sent somebody to tell you so. By mistake they were all given the same morning, and now they have been sitting in one small room for three hours, on two benches.\nYou are standing outside the door. You had expected shouting. But they are laughing. As soon as you go in, they may remember why they came.`,
  options: [
    { id: 'leave', label: 'Go away quietly', hint: 'Whatever is happening in there is happening without you.',
      effects: [{ commons: 7 }, { lords: 7 }, { keepers: 7 }, { dread: -5 }],
      advocate: 'whisperer', outcome: `By evening your lords and the villages have ended an old quarrel about water, and the priests have arranged a wedding. They come out with one complaint instead of three. It is short, it is polite, and it is mostly about drains. All of them have signed it.`,
      council: { whisperer: ["They've found something that they agree about, and it's you. But they'll get past that.", "If you leave them alone, by tonight they'll have agreed on how to get rid of you.", "After three hours they knew each other's names. They had begun to talk about other things than you."] } },
    { id: 'beer', label: 'Send them a barrel of beer', hint: 'And a ham. Say that it is from the doorkeeper.',
      effects: [{ gold: -30, scale: true }, { commons: 9,
      why: 'They tell everybody how good the beer is at your castle.' }, { lords: 8 }, { keepers: 8 }],
      advocate: 'warden', outcome: `At midnight they are still in there. Lord Garrick is showing the priests how you walk. A baker says that you are right about the drains, and the others shout him down. On their way out they all thank the doorkeeper. Somebody has to explain to him what for.`,
      council: { warden: ["They'll go home as friends, and with a headache. At your expense, of course.", "Beer will make it worse, child. By ten o'clock they'll be hitting each other with the benches.", "They had already been laughing for three hours. The beer didn't start anything. It only kept it going."] } },
    { id: 'in', label: 'Go in and sit down', hint: 'They will stop laughing. There is no chair for you.',
      effects: [{ commons: 6,
      why: 'You sat down on the same bench as everybody else.' }, { lords: 5 }, { keepers: 6 }, { honor: 5 }], hidden: [{ flag: 'sat_on_bench' }],
      outcome: `They stop laughing, and there is nowhere to sit. Then Lord Garrick moves closer to the priests and pulls a baker along by the sleeve. Now there is a little room at the end of the bench. "Well," says the baker, "and what are you here to complain about?"`,
      council: { chancellor: ["It will go very quiet. Then somebody will have to make room for you, and we'll see who.", "They'll remember why they came, and then they'll all shout at you at once.", "They had shared two benches for three hours. One more person didn't matter."] } },
  ],
});

wall({ who: 'Peverell', when: S => !!flag(S, 'peverell_salt'), text: 'Lord Peverell, who once came to dinner to kill you, is on the wall tonight. He has brought you the salt.' });
wall({ who: 'Sid Sprague', when: S => !!flag(S, 'sid_captain'), text: 'Sid Sprague, the pie seller who got two hundred men lost, has brought all of them. They show him where north is.' });
wall({ who: 'Sibyl Scrope', when: S => !!flag(S, 'on_sibyls_list'), text: 'Old Sibyl Scrope, who gave you her barley, was carried up in her chair. You are the last name on her list.' });
wall({ who: 'Sunniva', when: S => !!flag(S, 'met_sunniva'), text: 'Sister Sunniva, whose fire you put out, is on the wall. She has filled her pot with stones to throw.' });
wall({ who: 'Stroud', when: S => chose(S, 'rising_beaten') === 'write', text: 'Sergeant Stroud holds the left side of the gate. His sister, who blamed him for their mother\'s death, is standing beside him.' });
