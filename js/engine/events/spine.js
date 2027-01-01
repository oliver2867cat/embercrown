// The spine: the family, the fire, and the cards the whole story hangs on. Every other pack agrees with these.
// Spoilers throughout. How to tell it: docs/spec/writing.md. The facts: docs/spec/canon.md.
import { decision, wallLines } from '../events.js';
import { home, bond, firstDraw, emberSpent, winter, chose, seen, revealed, flag, who, owns, shutIn, threatened, realmKnows, knowsCompany, willing, refuser, wallHeld, gateBroken, gotIn } from '../data/storylib.js';

const thessaly = S => who(S, 'warden') === 'thessaly';
const hat = S => (flag(S, 'hat_given') ? `Go inside. You'll catch your death."` : `Put your hat on."`);
const unlit = S => !flag(S, 'lamp');
const atGate = S => !!flag(S, 'lamp_gate') && !flag(S, 'lamp');
const lit = S => !!(flag(S, 'lamp') || flag(S, 'lamp_gate'));
// Liora has something to say first (liora_learns, liora_sorry): never in the season in which she runs up from the crypt
const herTurn = S => home(S) && (flag(S, 'liora_fire') ? !chose(S, 'liora_learns') || S.t <= seen(S, 'liora_learns') : !chose(S, 'her_bag') && (!chose(S, 'liora_sorry') || S.t <= seen(S, 'liora_sorry')));

// ---------------------------------------------------------------------------------- Act I
decision({
  id: 'crown_weight', kind: 'story', title: 'Your first promise', scene: 'hearth', speaker: 'warden', order: 0, urgent: true, first: true,
  trigger: S => S.t === 0,
  text: `Three hundred people have come to see you crowned. Mother Thessaly, who tends the magic fire under your castle, puts your father's crown on your head. Nineteen days ago he fell down the stairs to that fire, and died.\nNow everyone is waiting. A new ruler makes one promise, out loud, in front of them all. "Say it loudly," Thessaly whispers. "They'll never let you forget it."`,
  options: [
    { id: 'shield', label: 'Nobody will go hungry', hint: 'A promise to your people. You will have to keep them fed.',
      effects: [{ oath: 'vow_shield' }, { commons: 8 }, { lords: -4,
      why: "Most of that bread will have to come out of their barns." }], hidden: [{ flag: 'vow', v: 'shield' }],
      outcome: `For a moment nobody makes a sound. They have heard promises before. Then a thin man at the back starts to cheer. His wife tries to quiet him, and he won't stop. In the end the whole hall is shouting your name.` },
    { id: 'restorer', label: 'I will win back our lost towns', hint: 'Win back six towns, and never give one up again. It means war.',
      effects: [{ oath: 'vow_restorer' }, { lords: 8 }, { commons: -4,
      why: "It's their sons who would have to do the fighting." }], hidden: [{ flag: 'vow', v: 'restorer' }],
      outcome: `The lords jump to their feet, the young ones first. The old ones get up more slowly. They have heard this promise before, from your father, in this same hall. He had nine towns when he made it. He left you three.` },
    { id: 'keeper', label: 'The fire will never go out', hint: 'A promise to the priests. The fire gives you magic.',
      effects: [{ oath: 'vow_keeper' }, { keepers: 8 }, { ember: 2 }], hidden: [{ flag: 'vow', v: 'keeper' }],
      outcome: `The fire hears it too. The flames leap up as high as a man, all by themselves, and the front row jumps back. Thessaly wipes her eyes with her sleeve. "There," she says. "It likes you. It never liked him."` },
  ],
});
decision({
  id: 'first_council', kind: 'story', title: 'Your first council', scene: 'council', speaker: 'chancellor', order: 1, urgent: true, long: true,
  trigger: S => S.t === 0,
  text: `Four people sit at your council table, and none has good news. {chancellor}, who looks after your money, says that you owe the Merrow Bank {debt} gold. {marshal}, who leads your army, has four hundred soldiers. Your spy, {whisperer}, stops humming. "Your neighbour, Baron Ulric, knows both numbers," she says. "He wants your land."\n"Ask the magic fire for help," says Mother Thessaly, who tends it. "Every miracle makes me a little older, but I don't mind. For twelve years your father never let me." You have time and money for one thing this season.`,
  options: [
    { id: 'grain', label: 'Buy grain for the winter', hint: "Nobody will starve this year. It won't stop the Baron.",
      effects: [{ gold: -30 }, { grain: 20, sure: true }],
      advocate: 'chancellor', council: { chancellor: ["The old farmers say it will be a bad year. We will need every sack.", "We may not even need it, {grace}. But I would sleep better.", "The old farmers had seen it coming. {chancellor} never asked them.", 'thin_harvest'] },
      outcome: `{chancellor} buys from a dozen different farms, quietly, so that nobody can raise the price. A month later he walks you through the full barns with a lantern, like a man showing off his children. You have never seen him so happy.` },
    { id: 'drill', label: 'Train more soldiers', hint: 'A hundred farm boys with spears. They have never fought.',
      effects: [{ unit: 'spears' }, { gold: -20 }, { manpower: -1 }],
      advocate: 'marshal', council: { marshal: ["We will need them sooner than you think, {grace}.", "We have time. Nobody goes to war before summer.", "{marshal} thought that the Baron would wait for dry roads. He didn't wait.", 'harrow_bridge'] },
      outcome: `A hundred farm boys learn to march in the rain. Half of them don't know left from right. {marshal} limps up and down the line on his bad knee and straightens their spears. "Will there be a war?" one boy asks him. "Yes," says {marshal}. "Stand up straight."` },
    { id: 'fire', label: 'Use the magic fire', hint: `A night of miracles, and some gold. {warden} grows a little older.`,
      effects: [{ ember: -1 }, { gold: 25 }, { commons: 5 }, { keepers: 4 }], hidden: [{ rel: -5, house: 'hollin', why: 'It was a bitter night in Hollin, in the middle of spring. They blame your fire.' }], agenda: 'sarn',
      advocate: 'warden', advice: { warden: "It's what I'm for, child. Don't you dare feel sorry for me.", whisperer: "The whole north will hear that you have magic. That's better than spears." },
      council: { whisperer: ["Your people will love it. It will frighten your neighbours.", "The whole north will hear that you have magic. Everybody will want to be your friend.", "Hollin, next door, had a bitter night. They think that your fire took their warmth."] },
      outcome: `The fire comes to your hand, warm as bread. For an hour every fireplace in the capital burns gold, and people dance in the street without their coats. In the morning the castle steps are covered with coins. Thessaly sleeps for two days, and wakes up proud.` },
  ],
});
decision({
  id: 'toll_chain', kind: 'story', title: 'A chain from the Baron', scene: 'hall', speaker: 'herald', speakerName: "The Baron's messenger", order: 2, long: true,
  trigger: S => S.t === 0,
  text: `Your neighbours have sent presents for your crowning. Four of them are polite. The fifth comes from Baron Ulric of Varkald, who lives next door. He makes your farmers pay him to use your own road, and he would like the rest of your land as well.\nHe has sent you an iron chain. It has four hundred links, one for every cart of yours that he has stopped. "The Baron hopes that it fits," says his messenger. Your whole court is watching.`,
  options: [
    { id: 'wear', label: 'Wear it to dinner', hint: "Laugh at yourself before he can. It isn't very royal.",
      effects: [{ commons: 5,
      why: "By morning every inn in town is telling the story." }, { lords: -4,
      why: "They didn't put a crown on you to see you wear a chain." }, { rel: 5, house: 'varkald',
      why: "His messenger acted the whole scene for him, twice. The Baron cried with laughter." }], hidden: [{ flag: 'chain_worn' }],
      council: { whisperer: ["The Baron will laugh, and like you for it. Your lords won't like it at all.", "He will think that you are weak, and take the rest of your land.", "Nobody had ever laughed at one of the Baron's jokes before. It made him happy."] },
      outcome: `You wear the chain through the whole dinner. At first nobody dares to look. Then you ask the messenger to pass you the salt, because you can't reach it in your new jewellery, and the whole hall roars with laughter. He goes home early. Your neck hurts for a week.` },
    { id: 'link', label: 'Send one link back, cut in two', hint: 'A threat: this far, and no further.',
      effects: [{ dread: 4 }, { rel: -12, house: 'varkald',
      why: "He had to hear it from his own messenger, in front of his men." }], hidden: [{ flag: 'chain_cut' }],
      advocate: 'marshal', council: { marshal: ["He will be furious, {grace}. But he will think twice.", "He understands threats. After this he will leave us alone.", "The Baron doesn't mind a threat. But his own men laughed at him."] },
      outcome: `Your smith cuts one link in half, and you put the two pieces into the messenger's hand. He isn't smiling any more. "What shall I tell the Baron?" he asks. "Tell him there are three hundred and ninety-nine left," says {marshal}.` },
    { id: 'forge', label: 'Melt it into spearheads', hint: 'Good weapons, made from his own insult.',
      effects: [{ mat: 14, sure: true }, { lords: 3,
      why: "They like the joke. They like the spearheads even more." }, { rel: -10, house: 'varkald', why: "It was good iron, and it was his." }], hidden: [{ flag: 'chain_forged' }],
      council: { chancellor: ["Your lords will enjoy this. The Baron will want his iron back.", "It's only iron. The Baron won't even hear about it.", "The smith told the story in every inn on the road."] },
      outcome: `It makes ninety-one spearheads, and the smith won't take any money for his work. The Baron once stopped two of the smith's carts. The smith has only one wish: he wants to be there when you give the iron back.` },
  ],
});
decision({
  id: 'late_for_it', kind: 'story', title: 'Your sister comes home', scene: 'hall', speaker: 'liora', order: 10,
  trigger: S => S.t >= 2 && S.t <= 4,
  text: S => `Your sister Liora comes home, months too late for your father's funeral${shutIn(S) ? `, and straight through the enemy's camp` : ``}. She is nineteen, and she hasn't forgiven him. "He had a magic fire under the house that can heal anyone," she says. "And he let Mother die beside it."\nIt's true. Twelve years ago your mother fell sick. Your father could have saved her with the fire. He refused, and he never told you why. Liora takes your arm. "Promise me that you won't be like him."`,
  options: [
    { id: 'promise', label: 'Promise her', hint: 'She remembers everything. She will hold you to it.',
      effects: [{ commons: 4,
      why: "She tells it to the whole kitchen, and the kitchen tells the town." }, { keepers: 3,
      why: "The priests have waited twelve years for somebody who would use the fire." }], hidden: [{ flag: 'promised_liora' }, { inc: 'bond' }],
      outcome: `Liora punches you on the arm, quite hard. "Good," she says, and holds on to your sleeve for a while. In the morning she goes down to the house for the poor and throws out the manager. From now on she runs it herself. Nobody has asked her to.` },
    { id: 'reasons', label: 'Defend your father', hint: "He must have had a reason. You don't know what it was.",
      effects: [{ honor: 3 }, { commons: -3,
      why: "Nobody in the town has forgiven him for your mother." }], hidden: [{ flag: 'defended_father' }],
      outcome: `Liora doesn't shout. "Then he should have told us," she says. You hear her stop in front of your mother's old room, and stand there for a long time. In the morning she throws out the manager of the house for the poor. From now on she runs it herself.` },
    { id: 'almshouse', label: 'Put her in charge of the poor', hint: 'She needs something to do. She will spend your money.',
      effects: [{ gold: -25 }, { commons: 7 }], hidden: [{ flag: 'liora_almoner' }],
      outcome: `You give her the house for the poor. By evening she has thrown out the manager, bought sixty blankets with your money, and found out that you paid for the roof twice. She comes to dinner late and dirty. It's the first time in years that she looks happy.` },
  ],
});
decision({
  id: 'thin_harvest', kind: 'story', title: 'The harvest has failed', scene: 'village', speaker: 'warden', order: 20,
  trigger: S => S.t === 2 && S.prov.harrowdale.owner === 'player',
  text: `The harvest in Harrowdale, your farming valley, has failed. A third of the barley is missing, and winter is coming. Without more food, people will starve before spring.\nMother Thessaly is already rolling up her sleeves. The magic fire can fill the fields again in one night. "I did it once for your father, thirteen years ago," she says. "It takes something out of me. But I'm old, and what else am I for?"`,
  options: [
    { id: 'bless', label: 'Use the magic fire', hint: 'A full harvest overnight. Thessaly will be in bed for a week.',
      effects: [{ ember: -3 }, { grain: 35 }, { commons: 5 }, { keepers: 4 }], hidden: [{ rel: -7, house: 'hollin', why: 'Hollin had a hard frost the same week, and lost its beans. They say that it was your fire.' }], agenda: 'sarn',
      advocate: 'warden', advice: { warden: "Don't look at me like that, child. I have plenty left." },
      outcome: `In the morning the barley stands golden to the edge of the sky, and children run through it with their arms out. Old men take off their hats. Thessaly watches from a kitchen chair, because she can't stand. Her face is grey. She has never looked so proud.`,
      council: { whisperer: ["People will dance in the fields. But the neighbours will ask what we did.", "They will thank you every time they cut a loaf of bread. And nobody will be worse off.", "Here nobody was worse off. In Hollin, next door, the beans froze in the same week."] } },
    { id: 'ration', label: "Cut everyone's food", hint: 'Yours first, so that everyone can see it is fair.',
      effects: [{ commons: -6,
      why: "Nobody is angry with you. They are only hungry." }, { grain: 12 }, { honor: 5 }],
      advocate: 'marshal', outcome: `Half portions for everyone, starting with you. You nail the order to your own castle door before any other. People read it. Then they look up and see that there is no smoke from your kitchen either. Nobody cheers. But nobody throws a stone.`,
      council: { marshal: ["They will grumble, {grace}. But people can stand anything that is the same for everyone.", "There will be stones through the windows before the month is out.", "Nobody throws stones at a ruler who is as hungry as they are."] } },
    { id: 'buy', label: 'Buy grain from Lady Ysolde', hint: "She owns the bank. Now she'll know how hungry you are.",
      effects: [{ gold: -55 }, { grain: 24 }, { rel: 6, house: 'merrow' }], agenda: 'merrow',
      advocate: 'chancellor', outcome: S => (shutIn(S) ? `Thirty boats come up the river by night, past the enemy, from Merrow's great harbour.` : `Thirty wagons roll in from Heron's Quay, Merrow's great harbour.`) + ` There is a receipt tied to every sack, and a clerk who watches you sign each one. Nobody starves. The bread tastes of fish until spring.`,
      council: { chancellor: ["It can be here in two weeks, {grace}. But the bank will remember that we needed it.", "It can be here in two weeks, {grace}, and nobody needs to know that we were hungry.", "The bank's clerk wrote down every sack. A bank never forgets a hungry customer."] } },
  ],
});
decision({
  id: 'north_lamp', kind: 'story', title: 'The lamp in the north window', scene: 'window', speaker: 'petitioner', speakerName: 'Old Pask, who lights the lamps', order: 10,
  trigger: S => S.t >= 3 && S.t <= 4,
  text: `Every winter night an oil lamp burns in the north window of your castle, beside the old sickroom. It has burned there for twelve years. Your father ordered it. In his accounts it says only: "One lamp, north window. Not to be discussed."\nNow he is dead, and Old Pask, who lights the lamps, wants to know if he should go on. Oil is expensive, and nobody has slept in that corridor for years.`,
  options: [
    { id: 'keep', label: 'Keep it burning', hint: 'Twelve gold a year, to light an empty corridor.',
      effects: [{ gold: -12 }], hidden: [{ flag: 'lamp' }],
      outcome: `Pask nods and climbs up with his ladder. You can see the lamp from the yard, if you know where to look: one small light, facing north. There is nothing out there but snow.`,
      council: { chancellor: [null, "It is twelve gold a year for nothing, {grace}. That lamp has never done anybody any good.", "Somebody was looking for it. Every winter, for twelve years, your mother has come back to look at that light.", 'letter_text'] } },
    { id: 'out', label: 'Put it out', hint: "The hospital needs that oil. It's only a lamp.",
      effects: [{ gold: 12,
      why: "You pay for the hospital's oil as well. This year you need less of it." }, { commons: 3,
      why: "With that oil there is light for the doctors at night." }], hidden: [{ flag: 'lamp_out' }],
      advocate: 'chancellor', outcome: `{chancellor}, your chancellor, crosses it out of the accounts. The oil goes to the hospital, where it does some good. Pask takes the lamp down and asks if he may keep it. That night the north side of the castle is dark, for the first time in twelve years.`,
      council: { chancellor: [null, "Nobody will miss it, {grace}. I have paid for that lamp for years, and I never knew why.", "Somebody did miss it. Every winter your mother comes to look for that light, and that winter it was gone.", 'letter_text'] } },
    { id: 'gate', label: 'Hang it over the gate', hint: 'There it would at least help people find their way home.',
      effects: [{ gold: -12 }, { commons: 4 }], hidden: [{ flag: 'lamp_gate' }],
      outcome: `The carters bless you for it. Now they can see the gate from half a mile away. The window is only a window again, and after a few weeks nobody could tell you which one it was.`,
      council: { marshal: ["The carters will thank you for it, every night of the winter.", "It won't be any use there. People know where the gate is.", "In a snowstorm they don't. Every winter a few of them have driven into the river."] } },
  ],
});
decision({
  id: 'red_sleep', kind: 'story', title: "Your sister won't wake up", scene: 'snow', speaker: 'warden', order: 60, urgent: true, long: true,
  trigger: S => S.t >= 3 && S.t <= 5 && home(S),
  text: S => (shutIn(S) ? `Your sister Liora climbed down the wall, with blankets for the people outside, and gave away her own cloak as well.` : `Your sister Liora took blankets to Lastlight, your fort in the north, and gave away her own cloak on the way.`) + ` That evening the bells rang for the great healing day in Sarn, the holy city, and she went to bed early. Now nobody can wake her. Her cheeks are red, and her hands are like ice.\nMother Thessaly knows what it is: the red sleep. It killed your mother in nine days. You had it too, as a child. Thessaly burned it out of you with the magic fire, and it nearly killed her.`,
  options: [
    { id: 'burn', label: 'Use the magic fire', hint: 'It will work. It may be more than Thessaly has left.',
      effects: [{ ember: -4 }, { keepers: 5 }], hidden: [{ flag: 'liora_fire' }, { rel: -8, house: 'hollin', why: 'A calf froze in its stall in Hollin that night. They have sent you its bell.' }], agenda: 'sarn',
      advocate: 'warden', advice: { warden: "I begged your father to let me save your mother. He said no. Don't you say no.", whisperer: 'I was in the room when he said no to your mother. I can still hear it.' },
      outcome: `It takes the whole night. At dawn Liora sits up, furious, and says that she's starving. She eats nine eggs. Thessaly has to be carried to her bed, and she makes them stop at the door, so that she can listen to your sister eat.` },
    { id: 'nurse', label: 'Nurse her yourself', hint: "The doctors say: leave her alone in a cool room. You won't.",
      effects: [{ gold: -25 }, { unrest: 6, p: 'seat',
      why: "You sit in the kitchen for a month, and the town's business waits." }, { commons: 3,
      why: "Half the town has carried wood or soup up to your kitchen for her." }], hidden: [{ flag: 'liora_nursed' }, { inc: 'bond' }],
      outcome: `You carry her down to the kitchen, where it's warm and loud. You feed her soup, and there is always somebody beside her, talking. Cook tells her stories for weeks. On the thirty-first day Liora opens her eyes and says that Cook has got the ending wrong.` },
    { id: 'bark', label: 'Ask the forest people for help', hint: `They know a cure. In return, no magic fire for a year.`,
      effects: [{ oath: 'cold_year' }, { rel: 12, house: 'hollin',
      why: "In forty years nobody from your kingdom had ever asked them for anything." }], hidden: [{ flag: 'liora_bark' }],
      outcome: S => `A healer comes on a pony, with a bag of bark for tea` + (shutIn(S) ? `, and the enemy lets her through` : ``) + `. She puts everyone to work: wood, soup, somebody to sit and talk, day and night. When the snow melts, Liora wakes up. "So the tea works?" you ask. "The tea is for the helpers," says the healer.` },
  ],
});
decision({
  id: 'fathers_rooms', kind: 'story', title: "Your father's room", scene: 'council', speaker: 'none', order: 5, urgent: true,
  trigger: S => S.t >= 4,
  text: `Your father has been dead for a year. By custom his room stayed locked until tonight. Everything is where he left it: his desk, his coat behind the door, and your mother's old cup on its shelf. He drank hot milk from that cup every night at ten. In twelve years he never let anyone wash it.\nNow it's clean. Somebody has been in this room.`,
  options: [
    { id: 'search', label: 'Search the room', hint: 'Find out who was here, and what they wanted.',
      effects: [], hidden: [{ later: 'he_did_not_fall', in: 0 }],
      outcome: `You start with his desk. Your father kept every letter he ever got, and now every drawer is empty. They have been left a little open, as if to save you the trouble. Then you look at the fireplace. Somebody has burned paper in it.` },
    { id: 'morning', label: 'Come back in the morning', hint: "It still smells of him in here. You can't do this tonight.",
      effects: [{ honor: 1 }], hidden: [{ flag: 'grate_swept' }, { later: 'he_did_not_fall', in: 0 }],
      outcome: `You lock the door and sleep with the key under your pillow. In the morning the lock hasn't been touched. But somebody has been in the room again. The fireplace has been swept clean.` },
  ],
});
decision({
  id: 'he_did_not_fall', kind: 'chain', title: "Your father didn't fall", scene: 'council', speaker: 'none', order: 5, urgent: true, long: true,
  text: S => (flag(S, 'grate_swept')
    ? `In the yard you find what was swept out of your father's fireplace: burned letters. One corner didn't burn. `
    : `Your father's fireplace is full of burned letters. One corner didn't burn. `) +
    `It's in his handwriting: "I will tell all the houses, at the Feast. You may hate me for it." He was going to tell a secret, and somebody has burned it.\nYou ask about the night he died. The guard on the stairs was sent away early. Your father had walked down those stairs every night for twelve years. He didn't fall. Somebody pushed him, and only your council could have sent that guard away.`,
  options: [
    { id: 'council', label: 'Tell your council', hint: 'One of them may be the killer. Watch their faces.',
      effects: [{ loyalty: 5, seat: 'all', why: "You trusted them with it." }], hidden: [{ flag: 'ledger_open' }, { flag: 'council_told' }, { clue: 'fact_cup' }, { clue: 'fact_guard' }, { clue: 'fact_letter' }],
      outcome: `You put the cup and the scrap of paper on the table. {chancellor} straightens the paper. {marshal} swears. {whisperer} says nothing. "But he fell," says {warden}. Nobody answers. Each of them is looking at the other three.` },
    { id: 'liora', label: 'Tell only your sister', hint: 'She hated him. She would still want to know.',
      effects: [], hidden: [{ flag: 'ledger_open' }, { flag: 'liora_told' }, { inc: 'bond' }, { later: 'liora_finds', in: 3 }, { clue: 'fact_cup' }, { clue: 'fact_guard' }, { clue: 'fact_letter' }],
      req: S => (home(S) ? null : "Liora isn't here."),
      outcome: `Liora turns the cup over in her hands. "Mother's cup," she says. "I thought that he only drank from it to make us feel sorry for him." She puts it back very carefully. "I'll ask around. Everybody talks in front of me. They all know how much I hated him."` },
    { id: 'alone', label: 'Tell nobody', hint: 'You will have to eat dinner with the killer, and smile.',
      effects: [{ dread: 3 }], hidden: [{ flag: 'ledger_open' }, { flag: 'told_no_one' }, { later: 'sleepless', in: 2 }, { clue: 'fact_cup' }, { clue: 'fact_guard' }, { clue: 'fact_letter' }],
      outcome: `At dinner you watch their hands. {chancellor} cuts the meat into small squares. {marshal} eats fast, like a soldier. {whisperer} isn't eating at all. {warden} has fallen asleep over the soup. One of them killed your father. Somebody passes you the salt, and you say thank you.` },
  ],
});
const guilty = seat => S => !!S.traitor && S.traitor.seat === seat;
const FOUND = [{ clue: 'liora_c', if: guilty('chancellor') }, { clue: 'liora_m', if: guilty('marshal') }, { clue: 'liora_w', if: guilty('whisperer') }];
decision({
  id: 'liora_finds', kind: 'chain', title: 'What your sister found out', scene: 'kitchen', speaker: 'liora', cause: false,
  when: S => !(S.traitor && (S.traitor.struck || S.traitor.exposed)),
  text: S => `Your sister Liora has been asking about the night your father was killed. People talk freely in front of her, because everyone knows how much she hated him.\n` + ({
    chancellor: `"The kitchen boy took him his hot milk that night," she says. "It smelled of cloves, as always, and of something else. The boy licked the spoon, and then he slept through breakfast. Somebody put something in that milk."`,
    marshal: `"The stair boy went back that night to get his gloves," she says. "He heard somebody going down ahead of him. One step, and a rest. One step, and a rest. That wasn't Father. He always took those stairs two at a time."`,
    whisperer: `"I talked to the maid who cleans his fireplace," she says. "When they carried him up, dead, there was burned paper in it, and it was still glowing. So somebody burned his letters before anyone knew that he had died."`,
  }[(S.traitor && S.traitor.seat) || 'chancellor']),
  options: [
    { id: 'go_on', label: 'Tell her to keep asking', hint: 'It costs a few bribes. People are beginning to notice.',
      effects: [{ gold: -15 }], hidden: [{ inc: 'bond' }].concat(FOUND),
      outcome: `Liora grins. "I was going to do that anyway." She writes everything down in tiny letters and hides the paper in the flour jar in the kitchen. For a week there is flour in her hair. You decide not to mention it.` },
    { id: 'enough', label: 'Tell her to stop', hint: "The killer still lives here. You can't lose her too.",
      effects: [{ commons: 2,
      why: "She has time again for the house for the poor." }], hidden: FOUND,
      outcome: `Liora looks at you as if she had caught you stealing. "You're scared for me," she says. "That's disgusting." But she lets you walk her back to her room. Through the door you hear the bolt slide shut. Then you hear her push the bed in front of it.` },
  ],
});
decision({
  id: 'sleepless', kind: 'chain', title: "{whisperer} knows you can't sleep", scene: 'council', speaker: 'whisperer', cause: false,
  when: S => !(S.traitor && (S.traitor.struck || S.traitor.exposed)),
  text: `{whisperer}, your spy, waits until the others have left. "There is a light in your window until morning. And you have moved your bed, so that you can watch the door. What did you find in your father's room, {grace}?"\nYou know that he was murdered, and you have told nobody. A good spy could help you find out who did it. Unless the killer is standing in front of you right now.`,
  options: [
    { id: 'tell', label: 'Say what you found', hint: 'You need help. You might be asking the wrong person.',
      effects: [{ loyalty: 8, seat: 'whisperer' }], hidden: [{ flag: 'told_whisperer' }],
      outcome: `You say it quickly: the cup, the burned letters, the guard who was sent away. {whisperer} doesn't look surprised. "Thank you for telling me," says {whisperer}. "Don't tell anyone else. And from now on, lock your door yourself."` },
    { id: 'deny', label: 'Blame it on the dog', hint: 'It is a bad lie, and you will both know it.',
      effects: [{ dread: 2 }], hidden: [],
      outcome: `{whisperer} nods slowly. "The dog," says {whisperer}. "Of course." The next evening there is a sleeping potion outside your door. On the label it says, in neat, careful letters: "For the dog."` },
  ],
});
decision({
  id: 'his_coat', kind: 'story', title: "The list in your father's coat", scene: 'council', speaker: 'none', order: 34,
  trigger: S => S.t >= 6 && S.t <= 9 && !!chose(S, 'he_did_not_fall') && S.t > seen(S, 'he_did_not_fall'),
  text: `It's pouring with rain, so you put on your father's old coat. In the pocket there is a piece of paper, folded so often that it's falling apart. It's a list that he made for himself: "Things to say to the children."\nAsk Liora about her pony.\nNot "good". Say "well done".\nHer birthday. Before it, not after.\nTell them about\nThere it stops. He never said any of it.`,
  options: [
    { id: 'wear', label: 'Wear the coat', hint: 'The whole court will recognize it.',
      effects: [{ lords: 3 }, { commons: 2 }],
      outcome: `You roll up the sleeves. All that day people jump to their feet when you come in. For one second they think that it's him. Then they see who it is, and they stay standing.` },
    { id: 'liora', label: 'Show the list to Liora', hint: 'She thinks that he never cared about her.', req: S => (home(S) ? null : "She isn't here."),
      effects: [], hidden: [{ inc: 'bond' }],
      outcome: `Liora reads it twice. "So that was about the pony," she says. "Once he came all the way down to the stable, and stood there, and then he asked me if the roof was leaking." She folds the list up again. "I said no," she says.` },
    { id: 'hang', label: 'Put it back in the pocket', hint: 'Nobody else needs to know that he tried.',
      effects: [{ honor: 2 }],
      outcome: `That evening a kitchen boy brings you your bread, and you hear yourself say, "Well done." He is so surprised that he drops it.` },
  ],
});
decision({
  id: 'pie_safe', kind: 'story', title: 'Six children steal a pie', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Cook', order: 65,
  trigger: S => S.t >= 4 && S.t <= 14,
  text: `Cook has caught six hungry children stealing pies, and asks what you want done with them. They think that you hang thieves. So they have used the old counting rhyme to choose who will hang. It's the smallest.\nKing gave his hat, king gave his shoe,\nKing gave his coat to the likes of you.\nWho's the coldest? Guess who, guess who.\nOut goes the king, and out goes you.`,
  options: [
    { id: 'wash', label: 'Make them wash the dishes', hint: 'A punishment, and a warm kitchen to do it in.',
      effects: [{ lords: 2, why: "Your lords like to hear that a thief was made to work for it." }, { commons: 2, why: "Word gets round that your thieves are given dinner." }], hidden: [{ flag: 'rhyme' }],
      outcome: `They wash until midnight and break seventeen plates. Cook feeds them, because she can't stand the sight of their arms. The next evening all six are back at the kitchen door. They ask if anything is dirty.`,
      council: { marshal: ["They'll be back tomorrow, {grace}. It's warm in there.", "They won't dare to come near this kitchen again.", "Cook had fed them. Nobody had done that for weeks."] } },
    { id: 'play', label: 'Play the game with them', hint: 'You used to know that rhyme. Everybody in the yard can see you.',
      effects: [{ commons: 4 }, { lords: -2,
      why: "A ruler doesn't play in the yard with thieves, they say." }], hidden: [{ flag: 'rhyme' }, { flag: 'counted_out' }],
      outcome: `You still know every word. You stand in the circle, the rhyme goes round, and it ends on you. "You're out! You're dead!" they scream, and they have never been so happy. The smallest one gives you her pie, to cheer you up.`,
      council: { whisperer: ["The town will love it. Your lords will shake their heads.", "Nobody outside this kitchen will ever hear of it.", "Six children told everybody they met that they had killed you. After a while they said that it was a game."] } },
    { id: 'keep', label: 'Let them keep the pies', hint: "They are hungry, and there is food in your kitchen.",
      effects: [{ grain: -6 }, { commons: 5 }], hidden: [{ flag: 'rhyme' }],
      outcome: `By the end of the week there are thirty children at the kitchen door. Cook doesn't say a word to you about it. She only bakes the pies smaller.`,
      council: { chancellor: ["Tomorrow there will be more of them at the door, {grace}.", "Six children and a few pies. That will be the end of it.", "Six hungry children have hungry friends."] } },
  ],
});
decision({
  id: 'prue', kind: 'story', outside: true, title: 'Prue wants to serve the fire', scene: 'hearth', speaker: 'petitioner', speakerName: 'Prue, a girl of fourteen', order: 41,
  trigger: S => S.t >= 5 && S.t <= 15 && !revealed(S) && thessaly(S),
  text: `Prue is fourteen, and her father makes leather. She has walked here from Harrowdale, your farming valley, with her shoes in her hand, so that they won't wear out. She wants to become a Keeper, a priest of the magic fire.\nEveryone knows what the fire does to those who tend it. Mother Thessaly, your Keeper, is past sixty and looks ninety. "I've got plenty of years," says Prue. "She can have some of mine."`,
  options: [
    { id: 'yes', label: 'Let her serve the fire', hint: 'Thessaly could rest. A child would pay for it.',
      effects: [{ keepers: 5 }, { ember: 1 }, { commons: -3, why: "Everybody in the town has a daughter." }], hidden: [{ flag: 'prue', v: 'keeper' }], agenda: 'sarn',
      advice: { whisperer: 'She chose it herself, {grace}. At her age nobody asked me.' },
      outcome: `Every morning Prue gets up in the dark and sits with the fire, so that the old woman can sleep. By New Year she has begun to look at her face in the backs of spoons. She is looking for the first wrinkle.`,
      council: { warden: ["She'll stay, child. I know that look.", "She won't last a month. It's dark down there, and nobody thanks you.", "She had meant it. She had walked here barefoot to save her shoes."] } },
    { id: 'ask', label: 'Let Thessaly decide', hint: 'She knows the price better than anyone.',
      effects: [{ loyalty: 6, seat: 'warden' }, { keepers: 2 }], hidden: [{ flag: 'prue', v: 'step' }],
      outcome: `Thessaly looks her up and down. "Come back when you've lived a little," she says. "Fall in love. Have one really good summer. Then you'll have something worth taking." Prue says that she'll wait, and sits down on the step. She is still there in the morning.` },
    { id: 'no', label: 'Send her home', hint: 'With new shoes. She will be angry, and she will stay young.',
      effects: [{ gold: -8 }, { commons: 4 }, { keepers: -3 }], hidden: [{ flag: 'prue', v: 'home' }],
      outcome: `She wears the new shoes as far as the gate, to be polite. Then she takes them off and carries them. There is a small holy fire in the shrine at Harrowdale. A month later you hear that a girl sits beside it every night.`,
      council: { warden: ["She'll find another fire to sit beside, wherever you send her.", "She'll be angry for a week, child. Then she'll meet a boy and forget all about it.", "She hadn't come for a place at court. She had come for a fire, and any fire would do."] } },
  ],
});
decision({
  id: 'walnuts', kind: 'story', title: 'The game your sister always wins', scene: 'kitchen', speaker: 'liora', order: 30,
  trigger: S => S.t >= 7 && S.t <= 9 && home(S),
  text: `It's past midnight, and you and your sister Liora are in the kitchen, playing the only game you two have. There is a bowl of walnuts. You take turns, one, two or three at a time, and whoever takes the last one has to pay.\nThere are five left, and it's your turn. There are always five left when it's your turn. You have never beaten her, not once in your life.`,
  options: [
    { id: 'pay', label: 'Lose, and pay her', hint: "She'll want something for the poor. She always does.",
      effects: [{ gold: -20, scale: true }, { commons: 6 }], hidden: [{ inc: 'bond' }],
      outcome: `You take two, she takes two, and the last one is yours. "Boots," says Liora. "For everyone at the house for the poor. Good ones, not the cheap ones." She pulls the list out of her pocket. She wrote it before you sat down.` },
    { id: 'ask', label: 'Ask her about that winter', hint: 'The winter your mother died. You never talk about it.',
      effects: [], hidden: [{ inc: 'bond' }, { flag: 'asked_that_winter' }],
      outcome: `Liora stops chewing. "You had the same sickness, and he let the fire save you," she says. "Then Mother had it, and he said no, and he wouldn't say why. The night we buried her, he came up from her tomb with snow on his boots. Snow, in a cellar."` },
    { id: 'work', label: 'Go back to work', hint: 'There are letters waiting. There always are.',
      effects: [{ lords: 4,
      why: "For once their letters are answered the same night." }],
      outcome: `There are five letters, and only one of them matters. Behind you, Liora goes on playing by herself, first your turn, then hers. You hear her lose on purpose.` },
  ],
});

// ---------------------------------------------------------------------------------- Act II
decision({
  id: 'walnuts_2', kind: 'story', title: 'Your sister lets you win', scene: 'kitchen', speaker: 'liora', order: 21,
  trigger: S => S.t >= 13 && S.t <= 27 && winter(S) && home(S),
  text: `It's winter, and you and Liora are in the kitchen with the bowl of walnuts again. You take turns, one, two or three at a time, and whoever takes the last one has to pay. She always leaves you five, and you always lose.\nTonight she has left you four. If you take three, she must take the last one. You would win, for the first time in your life. She is scratching at the table and watching you count.`,
  options: [
    { id: 'truth', label: 'Win, and ask for a secret', hint: 'She will have to tell you something true.',
      effects: [], hidden: [{ inc: 'bond' }],
      outcome: `Liora looks at the one walnut that is left. "I sleep with my boots on," she says. "Ever since Mother died. In case." She laughs, and it comes out wrong. "And I'm still angry with Father. I'm afraid that if I stop, there won't be much left of me."` },
    { id: 'owe', label: 'Win, and let her owe you one', hint: 'You could ask for it later. She hates owing anybody.',
      effects: [], hidden: [{ inc: 'bond' }, { flag: 'owes_nut' }],
      outcome: `"One what?" says Liora. "I'll tell you when I need it," you say. "That isn't how the game works." "It is when you lose." She thinks about it for longer than a joke needs. "All right," she says. "I owe you one."` },
    { id: 'lose', label: 'Lose on purpose', hint: 'She will know exactly what you did.',
      effects: [{ gold: -20, scale: true }, { commons: 4, why: "She spends it on boots, as always." }], hidden: [{ inc: 'bond' }],
      outcome: `You take two, she takes one, and the last one is yours. "I gave you that game, you idiot," says Liora, and she means it. You are halfway up the stairs before it hits you. She has never let you win before. Not once in your life.` },
  ],
});
const FEW = { 1: 'one small stone', 2: 'two small stones', 3: 'three small stones', 4: 'four small stones', 5: 'five small stones', 6: 'six small stones' };
decision({
  id: 'fire_tally', alone: true, kind: 'story', title: 'What the magic really costs', scene: 'hearth', speaker: 'ashwalker', order: 0, urgent: true, long: true,
  trigger: S => !revealed(S) && S.t >= 14 && (
    (!!flag(S, 'solmere_read') && S.t > seen(S, 'solmere_gate')) || (!!flag(S, 'guessed') && S.t > seen(S, 'quiet_village')) ||
    (!!chose(S, 'quiet_village') && S.t >= 17) || S.t >= 20),
  text: S => {
    const n = emberSpent(S), she = thessaly(S);
    return `In the middle of the night the hermit is waiting at the door of the magic fire. He is the old man who walked out of the Grey. ` + (chose(S, 'ashwalker_errand') && !flag(S, 'went_north') ? `You wouldn't ride north with him, so now he has to tell you here. ` : `Since his first night here he has kept away from that fire. `) + `He holds out ` +
      (n > 1 ? (FEW[n] ? `a cloth with ${FEW[n]} in it` : `a cloth full of small stones`) + `, one for every Ember of magic that you have used.`
        : n ? `a cloth with one small stone in it, for the one Ember of magic that you have used.`
          : `an empty cloth. There would be a stone in it for every Ember of magic that you had used, and you have never used one.`) +
      (n > 0 ? `\n"You think that ` + (she ? `Mother Thessaly pays` : `the Keepers pay`) + ` for your miracles," he says. ` + (she ? `"So does she. She is so proud of it that I couldn't tell her. It isn't her, {grace}."` : `"So do they. They are so proud of it that I couldn't tell them. It isn't them, {grace}."`)
        : `\n"You think that ` + (she ? `Mother Thessaly` : `the Keepers`) + ` would have paid for them," he says. ` + (she ? `"So does she. It isn't her, {grace}. It never was."` : `"So do they. It isn't them, {grace}. It never was."`));
  },
  options: [
    { id: 'take', label: 'Take the cloth from him', hint: 'He has carried this alone for a long time.',
      effects: [], hidden: [{ later: 'fire_tally_2', in: 0 }],
      outcome: S => (emberSpent(S) > 0 ? `It is much heavier than it looks. ` : `It weighs nothing at all. `) +
        `"Then who pays?" you ask. He looks at the stairs, not at the fire. "The fire doesn't make warmth," he says. "It never did. It only moves it from one place to another. Every time you warm your people, somebody else goes cold."` },
    { id: 'ask', label: 'Ask him who pays', hint: 'Once you know it, you can never go back.',
      effects: [], hidden: [{ later: 'fire_tally_2', in: 0 }],
      outcome: `"I had a fire like this once," he says. "I thought that it made warmth, and that the people who looked after it paid for it. I was very kind to them. But it never made any. It only takes it from somebody, {grace}, and brings it to somebody else."` },
    { id: 'out', label: 'Have him thrown out', hint: "You don't want to hear it. The guards are listening too.",
      effects: [{ dread: 3 }], hidden: [{ later: 'fire_tally_2', in: 0 }],
      outcome: `The guards look at you, and then at him, and don't move. He buried some of their mothers. "The fire doesn't make warmth," he says over their shoulders. "It never did. It only takes it from somebody, {grace}, and brings it to somebody else."` },
  ],
});
decision({
  id: 'fire_tally_2', kind: 'chain', title: 'It takes whoever is coldest', scene: 'hearth', speaker: 'ashwalker', order: 0, urgent: true, long: true,
  text: S => {
    const e = firstDraw(S), sick = !!chose(S, 'red_sleep');
    const how = `"The fire looks for whoever is coldest," says the hermit, "and takes the last warmth they have. They fall asleep with red cheeks, and nobody can wake them."\nYou know what that is. It's the red sleep. It killed your mother. `;
    const end = (thessaly(S) ? ` Mother Thessaly stands up behind you. "It takes it from me," she says.` : ` {warden} stands up behind you. "It takes it from us," says {warden}.`) + ` "No," he says. "I'm sorry."`;
    if (!sick) return how + `"They are always poor," he says. "They have a hole in the wall, or their blankets came too late. You never hear about them."` + end;
    if (e && (e.why === 'thin_harvest' || e.why === 'bless')) return how + `He takes out the first stone. "Your barley. It took an old couple in Hollin." "And my sister?" you ask. "The Luminary healed a thousand people that day. She had given away her cloak."` + end;
    if (e) return how + `He takes out the first stone. "This is your ` + (e.why === 'first_council' ? `golden hour, in your first spring` : `first miracle`) + `. It took a shepherd on the road to Lastlight, and his little boy."` + end;
    return how + `"And your sister?" you ask. "The Luminary healed a thousand people that day," he says. "She had given away her cloak."` + end;
  },
  options: [
    { id: 'fourteen', label: 'Ask who paid for your sister', hint: S => (!S.flags.liora_fire ? 'She got well without the fire.' : chose(S, 'quiet_village') ? 'You saved her with the fire. You already know the village.' : 'You saved her with the fire, so somebody else went cold.'),
      req: S => (S.flags.liora_fire ? null : 'You did not use the fire on her.'),
      effects: [{ honor: 3 }], hidden: [{ do: 'reveal' }, { flag: 'asked_marrow' }, { later: 'what_now', in: 0 }],
      outcome: S => `"Not one person," he says. "Fourteen." He shows you another stone. There are fourteen scratches on it. "Skelby, in the north. They were sitting at supper. The whole village fell asleep at the table, so that your sister could wake up."` + (flag(S, 'spoon') ? ` You still have one of their spoons.` : chose(S, 'ashwalker_errand_2') === 'no' ? ` "The shoe was from there," he says.` : chose(S, 'ashwalker_errand') === 'no' && !flag(S, 'went_north') ? ` "I dug the graves with your spade," he says.` : ``) },
    { id: 'number', label: 'Ask how many have died', hint: 'He will know the exact number.',
      effects: [{ honor: 3 }], hidden: [{ do: 'reveal' }, { flag: 'asked_number' }, { later: 'what_now', in: 0 }],
      outcome: S => { const n = Math.round(emberSpent(S) * 11.3); return n > 0
        ? `"For your miracles? ${n}," he says. He doesn't have to think about it. "That isn't many. I was a king once, and I killed my whole kingdom with a fire like this. I healed everybody who asked me. They loved me for it, right to the end."`
        : chose(S, 'jubilee') === 'send' ? `"For you? Nobody," he says. "You sent thirty sick people to the Luminary, and he healed them, and others went cold for it. But that is on his account, not on yours. You didn't know." He folds up the empty cloth very carefully.`
        : `"For you? Nobody," he says. "You have never used it. Do you know how long it is since I could say that to anybody?" He folds up the empty cloth. Then he unfolds it again, to have another look.`; } },
    { id: 'who', label: 'Ask who else knew', hint: 'Somebody must have known, and said nothing.',
      effects: [], hidden: [{ do: 'reveal' }, { flag: 'sarn_knew' }, { later: 'what_now', in: 0 }],
      outcome: `"The Luminary has always known," he says. "So have the forest people. And your father knew. He was going to tell all the great houses, at the Feast, and I was going to stand next to him." He turns over his hands and looks at them. "I had even washed."` },
    { id: 'house', label: 'Throw him out of your castle', hint: "He has never lied to you. That's the worst of it.", req: S => (chose(S, 'fire_tally') === 'out' ? "You have tried that. The guards won't touch him." : null),
      effects: [{ dread: 5 }], hidden: [{ do: 'reveal' }, { flag: 'sent_him_out' }, { later: 'what_now', in: 0 }],
      outcome: `"Yes," he says. "I threw somebody out too, when they told me." He leaves the cloth on the top step, neatly folded, where you won't trip over it. He goes only as far as the stable. In the morning he is still there.` },
  ],
});
decision({
  id: 'what_now', kind: 'chain', title: 'What your father did at night', scene: 'hearth', speaker: 'warden', order: 1, urgent: true, long: true,
  text: S => (thessaly(S)
    ? `The hermit has gone back to the stable. Mother Thessaly looks at her wrinkled hands. For forty years she believed that the fire took her youth to make its magic, and that it was worth it. "Then I'm only old," she says. "I could have slept more."\n`
    : `The hermit has gone back to the stable. {warden} looks at the fire. It has burned so high and bright since you were crowned, and all of you were proud of it.\n`) +
    `Your father's rake is leaning by the stairs. So that's what he did down here every night for twelve years. He covered the fire with ash, to keep it small. He was going to tell everybody why, at the Feast. Somebody killed him first.`,
  options: [
    { id: 'rake', label: 'Never use the fire again', hint: 'Cover it with ash every night, as your father did.',
      effects: [{ oath: 'cold_crown' }, { honor: 5 }, { keepers: -8 }], hidden: [{ flag: 'rake' }],
      outcome: `You rake ash over the fire until there is only a thin red line left. It takes an hour. Your hands fit the worn places on the handle. Somewhere in the north tonight a stranger wakes up with cold feet, and complains about it, and lives.` },
    { id: 'careful', label: 'Use it only when you must', hint: 'Each time, a stranger will freeze. You will know it.',
      effects: [{ keepers: -3 }, { loyalty: -6, seat: 'warden' }], hidden: [{ flag: 'careful' }],
      outcome: S => `"Carefully," says {warden}. "Yes." Neither of you looks at the other. ` + (thessaly(S) ? `"Your father was careful too, for years," she says. "He said it just like that. And then there was one bad harvest."` : `It sounded like a better answer before you said it out loud.`) },
    { id: 'feed', label: 'Make the fire bigger', hint: 'Your own people come first. Strangers will pay for it.',
      effects: [{ ember: 4 }, { dread: 6 }, { keepers: 4 }], hidden: [{ flag: 'chose_fire' }, { ash: 10 }, { later: 'her_bag', in: 1 }], agenda: 'sarn',
      outcome: `The fire jumps into your hand, eager, and warm as bread. With this you could put a roof on every house and food on every table. You turn around to say so. {warden} has gone, and you are alone.` },
  ],
});
decision({
  id: 'her_bag', kind: 'chain', title: 'Your sister is leaving you', scene: 'hall', speaker: 'liora', order: 1, urgent: true,
  when: S => home(S) && !!flag(S, 'chose_fire'),
  text: `Your sister's bag is standing in the hall, packed. "I asked the hermit what was wrong with you, and he told me," says Liora. "Every time you use the fire, somebody freezes to death. You know that, and you want to make it bigger."\nShe has buttoned her coat wrong. "For twelve years I called Father a murderer, and he wasn't one. Then I came home to you."`,
  options: [
    { id: 'stay', label: 'Ask her to stay', hint: 'She will tell you her price. You know what it is.',
      effects: [{ liora: 'rebel' }, { commons: -4,
      why: "The whole town was fond of her, and asks where she has gone." }], hidden: [{ later: 'cold_villages', in: 4 }],
      outcome: `"Then put it out," says Liora. She waits for your answer, and for Liora she waits a very long time. In the silence you can both hear the fire under the floor. Then she picks up her bag and goes.` },
    { id: 'door', label: 'Let her go', hint: "You won't stop her. It's raining, and she has no hat.",
      effects: [{ liora: 'rebel' }, { commons: -4,
      why: "The whole town was fond of her, and asks where she has gone." }], hidden: [{ later: 'cold_villages', in: 4 }, { flag: 'opened_door' }],
      outcome: `She didn't expect that. She runs down the steps, two at a time, so that you can't see her face. On the table in the hall she has left you five walnuts in a row. It's your turn.` },
    { id: 'lock', label: 'Lock her in her room', hint: 'She would be safe here. She would never forgive you.',
      effects: [{ liora: 'rebel' }, { dread: 5 }, { manpower: -1 }], hidden: [{ later: 'cold_villages', in: 4 }, { flag: 'locked_door' }],
      outcome: `In the morning she is gone. So is the guard at her door, and so is the second guard, who was there to watch the first one. They have left their keys on your breakfast plate, side by side.` },
    { id: 'back', label: 'Give up the fire', hint: 'Cover it with ash every night, and never use it again.',
      effects: [{ oath: 'cold_crown' }, { honor: 3 }, { keepers: -8,
      why: "The priests live for that fire, and you have covered it with ash." }], hidden: [{ unflag: 'chose_fire' }, { flag: 'rake' }, { inc: 'bond' }],
      outcome: `You have to say it twice, because the first time nobody could have heard it. She carries the bag back up and puts it under her bed, still packed. On Sunday she takes out one sweater. At the end of the month she takes out another. By spring it's empty.` },
  ],
});
decision({
  id: 'cold_villages', kind: 'chain', title: 'Your sister leads a rebellion', scene: 'village', speaker: 'marshal', order: 12, urgent: true, cause: false,
  when: S => !!(S.liora && S.liora.role === 'rebel') && !flag(S, 'liora_back'),
  text: `{marshal} has a report, and doesn't want to read it to you. Twenty-four villages in the north have put out their holy fires with buckets of water. They burn wood now, and sleep six to a bed, so nobody there is ever cold or alone. Not one of them has caught the red sleep since. They have also stopped paying taxes.\nThey are led by a young woman in a very ugly knitted hat. "It's your sister, {grace}," says {marshal}.`,
  options: [
    { id: 'wood', label: 'Send them firewood in secret', hint: 'She is a rebel. She is also your sister.',
      effects: [{ mat: -25 }, { commons: 4,
      why: "Carts of wood that come back get noticed. People see that you tried." }], hidden: [{ flag: 'sent_wood' }],
      outcome: `All of it comes back, neatly stacked, with a bill for the stacking. You know the handwriting. The bill is for five walnuts. You pay it, and you pick out good ones.`,
      council: { chancellor: ["She will send it back, {grace}. Your sister has her pride.", "She will be grateful. Nobody up there can say no to a cart of dry firewood.", "She knew who had sent it. She takes nothing from the crown."] } },
    { id: 'soldiers', label: 'Send soldiers', hint: "It's a rebellion, whoever is leading it.",
      effects: [{ dread: 5 }, { commons: -6,
      why: "You have sent soldiers against your own sister." }, { manpower: -1 }], hidden: [{ flag: 'sent_soldiers' }],
      outcome: `Sixty soldiers march north. A week later twenty of them come back, and they are all wearing knitted hats. The other forty have stayed with her. "She gave us soup," says the sergeant. He holds out his wrists, to be arrested.`,
      council: { marshal: ["Some of them won't come back. Nobody has to kill them for that.", "Sixty men will be enough, {grace}. They are only farmers up there.", "Nobody fought them. Your sister gave them soup, and a place beside a stove."] } },
    { id: 'let', label: 'Leave them alone', hint: 'They hurt nobody. But they pay you nothing any more.',
      effects: [{ lords: -4,
      why: "Villages that stop paying are catching, they say." }, { commons: 2 }], hidden: [],
      outcome: `The next month it is forty-eight villages. You have a map with a pin in it for every one of them. You have started to put the pins in yourself, at night, so that nobody else sees how many there are.`,
      council: { whisperer: ["More villages will follow her. And your lords will say that you are weak.", "In two months it will be over. Nobody up there can live without a holy fire for long.", "Nobody up there had caught the red sleep. The next villages noticed."] } },
  ],
});
decision({
  id: 'prue_again', kind: 'story', title: "Prue's first white hair", scene: 'hearth', speaker: 'petitioner', speakerName: 'Prue, a young Keeper', order: 40, patient: 25,
  trigger: S => revealed(S) && !!flag(S, 'prue') && !!chose(S, 'what_now') && S.t > seen(S, 'what_now') && (flag(S, 'prue') === 'home' ? owns(S, 'harrowdale') && !threatened(S, 'harrowdale') : !flag(S, 'thessaly_keeps')),
  text: S => (flag(S, 'prue') === 'step' ? `Prue, who helps to tend the fire now after all, has found her first white hair.` : `Prue, the girl who ` + (flag(S, 'prue') === 'home' ? `tends the little holy fire at Harrowdale` : `helps to tend the fire`) + `, has found her first white hair.`) + ` She has brought it to show you, folded in paper, so proud that she can't stand still. She believes that the fire takes her youth, and keeps people warm with it.\n` +
    `But you know that it isn't true. The fire takes from strangers, not from her. ` +
    (chose(S, 'it_gets_out') === 'read' ? `She heard you say so, at the granary, and she didn't believe it.` : chose(S, 'it_gets_out') ? `She has read it on people's doors, and she thinks that somebody made it up.`
      : flag(S, 'told_realm') ? `She heard you say so, on the castle steps, and she didn't believe it.` : `Nobody has told her.`),
  options: [
    { id: 'tell', label: 'Tell her the truth', hint: 'All those dark mornings were for nothing.',
      effects: [{ honor: 4 }, { keepers: -3 }], hidden: [{ flag: 'prue_knows' }],
      outcome: S => `She listens to the very end. Then she folds the paper up again, very small. "So all those mornings..." says Prue, and doesn't finish. At dawn she is ` + (flag(S, 'prue') === 'home' ? `beside her little fire as usual. This time she has brought a bucket of ash, to cover it.` : `on the stairs as usual. This time she's carrying a bucket of ash, to cover the fire.`) },
    { id: 'well', label: 'Tell her "well done"', hint: S => (chose(S, 'his_coat') ? "It was on your father's list. It is also a lie." : 'It is a kind lie. She will go on getting up in the dark.'),
      effects: [{ keepers: 4,
      why: "The young Keepers hear that you praised her for it." }, { honor: -3 }], hidden: [{ flag: 'prue_praised' }],
      outcome: S => `Prue blushes up to her ears. ` + (flag(S, 'prue') === 'home' ? `After that she gets up even earlier, they tell you. Whenever you ride through Harrowdale, she asks if you slept well.` : `After that you meet her on the stairs most mornings, while it's still dark. She always asks if you slept well.`) + ` You always say yes.` },
    { id: 'away', label: 'Give her other work', hint: 'Better for her. She will think that she did something wrong.',
      effects: [{ gold: -10 }, { commons: 4 }], hidden: [{ flag: 'prue_books' }],
      outcome: `You give her the accounts of the house for the poor, and a room with a window. She's good at it. She keeps the white hair in the front of the book. Every few months she asks you what it was that she did wrong.` },
  ],
});
decision({
  id: 'letter_two', kind: 'story', title: "Your mother's tomb is empty", scene: 'crypt', speaker: S => (home(S) ? 'liora' : 'none'), order: 5, urgent: true,
  trigger: S => revealed(S) && !!chose(S, 'what_now') && S.t >= seen(S, 'what_now') + 2 && (!herTurn(S) || S.t >= seen(S, 'what_now') + 5),
  text: S => (home(S)
    ? `Your sister Liora went down to the crypt, where your parents are buried, to tell your father that she was sorry. Now she comes running back up the stairs. The stone on your mother's tomb was loose, and she pushed it.\nThe tomb is empty. There is no body, only a folded shawl, and a letter in your father's handwriting. Liora is crying so hard that she can't read it.`
    : `Hob, your stonemason, has come up from the crypt, where your parents are buried. He is holding his hat in his hands. The stone on your mother's tomb was loose, and he wanted to fix it.\nThe tomb is empty. There is no body, only a folded shawl, and a letter in your father's handwriting. Hob hasn't read it. He wants you to know that.`),
  options: [
    { id: 'read', label: S => (home(S) ? 'Read it out to her' : 'Read it here, now'), hint: S => (home(S) ? 'Whatever it says, you will hear it together.' : 'You have waited for an answer since you were nine.'),
      effects: [], hidden: [{ later: 'letter_text', in: 0 }, { inc: 'bond', if: home }],
      outcome: S => (home(S) ? `You sit down on the cold step, close together, the way you did when you were small and in trouble. Your father pressed so hard that the pen went through the paper in two places. You begin to read, and have to stop, and begin again.`
        : `Hob goes to the far end of the crypt and looks at the wall, so that you can be alone. Your father pressed so hard that the pen went through the paper in two places. You begin to read, and have to stop, and begin again.`) },
    { id: 'first', label: S => (home(S) ? 'Read it alone first' : 'Take it up to your room'), hint: S => (home(S) ? 'Then you can decide how much she should know.' : 'You would rather be alone when you read this.'),
      effects: [], hidden: [{ later: 'letter_text', in: 0 }],
      outcome: S => (home(S) ? `You turn your back to her and begin to read. When you look round, she has stopped crying, and is holding out her hand. "All of it," says Liora. "Not just the parts that you think I can stand."`
        : `You lay it on your father's old desk. There are marks in the wood where his pen went through the paper. He wrote it here, in this chair, and never told you.`) },
  ],
});
decision({
  id: 'letter_text', kind: 'chain', title: "Your father's last letter", scene: 'crypt', speaker: 'none', order: 5, urgent: true, long: true,
  text: `"{name}, Liora. For eight years I knew what the fire does, and I was careful. Then the harvest failed. I used it once, for the barley, and it took your mother. If you wonder why she died, it was the barley.\nI wanted to burn the red sleep out of her. Before she fell asleep, she had said no: it would take somebody else. On the tenth night she got up and walked north, into the Grey, like so many others. Every winter she comes to the lamp, never to me. Keep it lit."`,
  options: [
    { id: 'hall', label: S => (realmKnows(S) ? 'Read it to everyone' : 'Read part of it to everyone'), hint: S => (realmKnows(S) ? 'They called him cold and weak. Now they can hear why.' : 'They called him cold and weak. You would leave out what the fire does.'),
      effects: [{ commons: 8,
      why: "For twelve years they had called him cold. Now they are ashamed." }, { honor: 5 }, { keepers: -5,
      why: "They could hear that you were leaving something out.", if: S => !realmKnows(S) }, { keepers: -5,
      why: "Now even a dead king has told everybody what their fire does.", if: realmKnows }], hidden: [{ flag: 'father_cleared' }],
      outcome: S => (realmKnows(S) ? `You read them every word. So that was why he had let the fire burn low, and why he lit that lamp for twelve winters. Nobody moves until you have finished. In the morning somebody has stacked firewood against his tomb. It's good dry oak.`
        : `You tell a full hall about the lamp, and why he lit it for twelve winters. You leave out the fire. Nobody moves until you have finished. In the morning somebody has stacked firewood against his tomb. It's good dry oak, and nobody saw who brought it.`) },
    { id: 'keep', label: 'Keep it in the family', hint: 'He wrote it to two children, not to a kingdom.',
      effects: [], hidden: [{ flag: 'letter_kept' }, { inc: 'bond' }],
      outcome: S => (home(S) ? `You fold it along his folds. "Every time I came home, I told him that I hated him," says Liora. "And every time he said, 'Good.' I thought that he was being cruel. He thought that he deserved it."`
        : `You fold it along his folds and put it in your mother's cup, and you put the cup back on its shelf. Then you write to Liora. You tear the letter up, and write it again.`) },
    { id: 'lamp', label: S => (flag(S, 'lamp') ? 'Go up to the lamp' : flag(S, 'lamp_gate') ? 'Bring the lamp back up' : 'Light the lamp again'),
      hint: S => (flag(S, 'lamp_back') ? 'You put it out once, and put it back. Now you know for whom.' : flag(S, 'lamp') ? 'You have kept it burning for years. Now you know for whom.' : flag(S, 'lamp_gate') ? 'You hung it over the gate. She looks for it in the window.' : 'You let it go out. She has been looking for it ever since.'),
      effects: [], hidden: [{ flag: 'lamp_relit', if: unlit }, { flag: 'lamp_known' }, { flag: 'lamp' }, { inc: 'bond' }],
      outcome: S => (flag(S, 'lamp') ? `It's only a lamp. You trim the wick with your fingers, and fill it up to the top. Then you sit down under it and look out into the dark until morning.`
        : flag(S, 'lamp_gate') ? `You carry it up from the gate yourself, lit, with your hand around the flame, all those stairs. Then you sit down under it and look out into the dark until morning.`
          : (flag(S, 'pask_cold') ? `You find the ladder yourself. ` : `Old Pask is asleep, so you find the ladder yourself. `) + `It takes three tries until the lamp burns. Then you sit down under it and look out into the dark until morning.`) },
  ],
});
// what the one who killed him kept back. Told in a cell, in a letter, or by the clerk who wrote it down
const LOST = { chancellor: 'Osric', marshal: 'Sir Brannoch', whisperer: 'Ilse' };
const theirs = S => (S.traitor && S.traitor.seat) || 'chancellor';
decision({
  id: 'last_word', kind: 'story', title: "Your father's last words", scene: 'council', speaker: 'none', order: 30, patient: 26, long: true,
  trigger: S => revealed(S) && !!chose(S, 'letter_text') && S.t > seen(S, 'letter_text') && !!flag(S, 'judged'),
  text: S => {
    const seat = theirs(S), name = LOST[seat], fate = flag(S, 'judged');
    if (fate === 'patron') return `${name}, who murdered your father, has written to you from far away. The letter is mostly about the food. But at the end it says: "Your father said something to me on the stairs, before he died. I left it out of my confession."\nIt isn't in the letter, because ` +
      ({ chancellor: `the Merrow Bank`, marshal: `the Queen`, whisperer: `the Luminary` })[seat] + ` reads everything first. You would have to send somebody to hear it.`;
    if (fate !== 'cell') return `${name} murdered your father, and was beheaded for it. Now the clerk who wrote down the confession has come to see you. He is holding a single sheet of paper by its edges.\n"I left one thing out of the official copy, {grace}," he says. "Your father said something on the stairs, before he died. It wasn't evidence, so I kept it back. I can't sleep with it in the house."`;
    return `${name}, who murdered your father, sits in your dungeon, and has asked to see you for the first time. "Your father said something to me on the stairs, before he died," says ${name}. "I have never told anyone. ` + ({
      chancellor: `I'll tell you, {grace}. But I would like a cell with a window. I have lost count of the days, and I have never in my life lost count of anything."`,
      marshal: `I'll tell you. But first I want to know how my daughter is. If she's eating. The Queen's people would tell you, if you asked."`,
      whisperer: `First tell me if it's raining. I used to know what everybody in this castle had for supper. Now nobody even tells me if it's raining."`,
    })[seat];
  },
  options: [
    { id: 'hear', label: S => (flag(S, 'judged') === 'patron' ? 'Send somebody to hear it' : flag(S, 'judged') !== 'cell' ? 'Read it' : ({ chancellor: 'Give him a window', marshal: 'Find out how his daughter is', whisperer: "Tell her that it's raining" })[theirs(S)]), hint: 'You will know what he said, and who heard it.',
      effects: [], hidden: [{ flag: 'all_but_one' }],
      outcome: S => {
        const seat = theirs(S), fate = flag(S, 'judged');
        if (fate === 'patron') return `You send a groom who can't read. He has learned it by heart, and shuts his eyes to say it. "Your father was sorry for every time he ever used the fire. All but one, he said. Then he looked up, at your room."`;
        if (fate !== 'cell') return `"He said that he was sorry for every time he had used the fire," the clerk has written. "All but one. Then he looked up, at the child's room." In the margin there is a small question in pencil: "Which one?"`;
        return ({
          chancellor: `They knock a few bricks out of the wall. Osric watches the sunlight cross the floor for a whole day before he speaks. "He was sorry for every time he had used the fire," he says. "All but one. Then he looked up, at your room."`,
          marshal: `She is eating. She's learning the fiddle, and she is terrible at it. He asks you to say that part again. "Your father was sorry for every time he'd used the fire," he says. "All but one. Then he looked up, at your room. I nearly went home."`,
          whisperer: `It is raining. You prop the far door open, so that she can hear it. "He was sorry for every time he had used the fire," says Ilse. "All but one. Then he looked up, at your room. He had written a page about it. I burned that one first."`,
        })[seat];
      } },
    { id: 'peace', label: S => `Forgive ${LOST[theirs(S)]}, and don't ask`,
      hint: S => (flag(S, 'judged') === 'patron' ? 'You write back one line.' : flag(S, 'judged') !== 'cell' ? `You put up a gravestone for ${theirs(S) === 'whisperer' ? 'her' : 'him'}.` : 'You open the cell door.') + ' You only want it to be over.',
      effects: [{ honor: 4 }, { lords: -4,
      why: "A murderer should lie in a ditch, they say, without a name." }], hidden: [{ flag: 'all_but_one' }, { flag: 'let_it_end' }],
      outcome: S => ({
        cell: `You don't ask what he said. You leave the cell door open and walk away. You are halfway down the passage when it comes after you, all in one breath. "He was sorry for every time he used the fire, all but one! Then he looked up at your room!"`,
        patron: `"I forgive you," you write, and nothing else. One line comes back, with nothing in it about the food. "He was sorry for every time he had used the fire, all but one. Then he looked up, at your room."`,
      }[flag(S, 'judged')] || `There is a gravestone now, where there wasn't one, with a name on it. That evening the clerk leaves his sheet of paper on your desk. "He was sorry for every time he had used the fire, all but one. Then he looked up, at the child's room."`) },
    { id: 'burn', label: 'Refuse to hear it', hint: 'You will never know what your father said.',
      effects: [{ dread: 3 }, { lords: 3,
      why: "They are glad that somebody has closed that book at last." }], hidden: [{ flag: 'never_heard' }],
      outcome: `Nobody brings it up again. But for weeks afterwards you catch yourself on the stairs to the fire, standing very still at the place where he fell, as if he might tell you himself.` },
  ],
});

// ---------------------------------------------------------------------------------- Act III
decision({
  id: 'act_three', alone: true, kind: 'story', title: 'They have turned around', scene: 'snow', speaker: 'marshal', order: 0, urgent: true, first: true, act: [2, 3], long: true,
  trigger: S => S.t >= 28,
  text: S => {
    const L = S.prov.lastlight && S.prov.lastlight.owner;
    return (L === 'grey' ? `Lastlight, your old fort in the north, has two signal fires. The first one means enemies. Nobody alive has ever seen the second. Tonight it's burning. Nobody lives there any more.`
      : L === 'player' ? `Lastlight, your fort in the north, has lit its second signal fire. The first one means enemies. Nobody alive has ever seen the second.`
        : `Lastlight, the fort in the north that you lost, has lit its second signal fire. The first one means enemies. Nobody alive has ever seen the second.`) +
      `\nIt's spring, but the snow hasn't melted. {marshal} has run all the way up the stairs. "The cold ones always walk north, {grace}. All those who froze, and got up again. Only a few of them ever came back, with the mist." "And now?" you ask. "They've turned around. All of them. They only walk when it's freezing. But they are coming here."`;
  },
  options: [
    { id: 'count', label: 'Count them', hint: 'You will know how many are coming. You may wish you didn\'t.',
      effects: [{ do: 'ready', k: 'walls', n: 5 }], hidden: [{ do: 'begin_act', n: 3 }, { flag: 'host_counted' }],
      outcome: `The scouts are gone for a week. "It isn't an army," says the youngest of them. "They have no flags. There's a man carrying bricks. There's a whole wedding." {chancellor} looks at the number for a long time. "These are all the people who ever paid for us."`,
      council: { marshal: ["Counting them will take a week, {grace}. And you won't like the number.", "There can't be more than a few thousand of them. We have beaten armies like that before.", "Nobody had ever counted them. They had been freezing to death for three hundred years."] } },
    { id: 'bells', label: 'Ring every bell in the land', hint: 'By tonight everybody will know.',
      effects: [{ manpower: 4 }, { commons: 4 }, { unrest: 6, p: 'all' }], hidden: [{ do: 'begin_act', n: 3 }],
      advocate: 'marshal', outcome: `It takes an hour until the last valley answers. By noon the road is full of people going both ways. Some are running from the north. The others are coming to you, and most of those are carrying something sharp.`,
      council: { marshal: ["Half of them will run, {grace}. The other half will come here with something sharp.", "They'll run. All of them. By tomorrow we'll be defending an empty country.", "Not everybody had somewhere else to go. And some of them didn't want to."] } },
    { id: 'raid', label: "Say that it's only a border raid", hint: 'The markets stay open. Nobody has to be afraid yet.',
      effects: [{ gold: 90, scale: true }, { lords: 4,
      why: "They sleep better, and their rents come in." }, { honor: -7,
      why: "You know what is coming, and you have lied about it to everybody." }], hidden: [{ do: 'begin_act', n: 3 }, { flag: 'south_lied_to' }],
      advocate: 'chancellor', outcome: `The markets stay open, and the merchants go on paying their taxes. All the great houses in the south write to wish you good hunting. You put their letters in a drawer, and you can't sleep.`,
      council: { chancellor: ["The merchants will go on paying. And nobody in the south will come to help us.", "The merchants will go on paying, {grace}. And the south will send help as soon as we ask.", "They believed you. Nobody sends an army against a border raid."] } },
  ],
});
decision({
  id: 'the_name', kind: 'story', title: 'Your mother is with them', scene: 'snow', speaker: 'ashwalker', order: 2, urgent: true, long: true,
  trigger: S => (S.flags.act || 1) >= 3 && !!chose(S, 'letter_text') && S.t >= 29,
  text: S => `"I was the king of Eskarne, in the north," says the hermit. "I healed every child they brought me, and everybody loved me. The fire took the warmth for it from my own people, until all were dead. I have walked behind them for almost thirty years.\n"One of them walks alone. She has bare feet, ` + (flag(S, 'left_shoes') ? `your sister's hair, and a pair of shoes in her hand. ` : `a nightgown, and your sister's hair. `) + `It's your mother, {grace}. ` +
    (flag(S, 'lamp_out') ? `Every winter she came to the last hill to look for the lamp. Then it was dark, and she stood there all night."`
      : flag(S, 'lamp_gate') ? `Every winter she comes to the last hill to look for the lamp. One year it had moved, and she looked all night."`
        : `Every winter she comes to the last hill, and looks at the lamp in your window."`),
  options: [
    { id: 'what', label: 'Ask him what he would do', hint: 'He has had almost thirty years to think about it.',
      effects: [{ honor: 3 }, { do: 'ready', k: 'folk', n: 4 }],
      outcome: `He takes a long time to answer. "Nobody ever asked the people if they minded," he says. "Not one of us, in three hundred years. We were too ashamed. I think that some of them would have said yes. If it was only a little. If we had asked."` },
    { id: 'stand', label: 'Ask him to fight at your side', hint: 'Those are his own people, out there.',
      effects: [{ unit: 'rangers', n: 1, xp: 3 }], hidden: [{ flag: 'halvard_stands' }],
      outcome: `He thinks about it. "I have walked behind them for almost thirty years," he says. "I suppose I can stand in front of them for one day." Then he asks if he could borrow a coat. Seventy forest rangers, who have fed him for years, will come too.` },
    { id: 'why', label: 'Ask what she wants', hint: 'He has watched them all for almost thirty years.',
      effects: [{ keepers: -2,
      why: "A priest was listening at the door. It isn't what they teach." }], hidden: [{ flag: 'asked_what_she_wants' }],
      outcome: `"Most of them were in the middle of something when it took them," he says. "There's a man with bricks who still wants to finish his wall. I don't know what your mother was doing. I only know that she hasn't finished it."` },
  ],
});
decision({
  id: 'bread_and_honey', kind: 'story', title: 'It was never the barley', scene: 'kitchen', speaker: S => (thessaly(S) ? 'warden' : 'petitioner'), speakerName: S => (thessaly(S) ? 'Mother Thessaly' : 'Cook'), order: 1, urgent: true, long: true,
  trigger: S => (S.flags.act || 1) >= 3 && !!chose(S, 'the_name') && S.t > seen(S, 'the_name'),
  text: S => (thessaly(S)
    ? `Mother Thessaly has brought you bread and honey, and she won't let go of the plate. "Your father lied in that letter," she says. "It wasn't the barley. It was you. You were nine, and you had the red sleep, and on the ninth night he told me to burn it out of you.\n"At dawn you sat up and asked for bread and honey, and I was so proud. Now I know where that fire got the warmth. Your mother was out in the snow, and she had given away her cloak."`
    : `Cook has brought you bread and honey, and a note from Mother Thessaly that she had been afraid to show you: "Your father lied in that letter. It wasn't the barley. It was you. You were nine, you had the red sleep, and on the ninth night he told me to burn it out of you.\n"At dawn you sat up and asked for bread and honey, and I was so proud. Now I know where that fire got the warmth. Your mother was out in the snow, and she had given away her cloak."`),
  options: [
    { id: 'why', label: 'Ask why he lied', hint: `He took the reason to his grave. But she was there.`,
      effects: [], hidden: [{ flag: 'knows_price' }, { flag: 'knows_why' }, { later: 'what_it_meant', in: 0 }],
      outcome: S => (thessaly(S) ? `"Because she made him swear," says Thessaly. "When they carried her home she was still awake. She held him by the sleeve. 'Don't ever tell them,' she said. 'They'd think that they had to deserve it.' Then she fell asleep, and nine days later she was dead."`
        : `"Because she made him swear," says Cook. "When they carried her home she was still awake. She held him by the sleeve. 'Don't ever tell them,' she said. 'They'd think that they had to deserve it.' Then she fell asleep, and nine days later she was dead."`) },
    { id: 'liora', label: 'Tell Liora', hint: 'Her mother didn\'t die for some barley. Liora should know that.', req: S => (home(S) ? null : "She isn't here."),
      effects: [], hidden: [{ flag: 'knows_price' }, { flag: 'liora_knows' }, { inc: 'bond' }, { later: 'what_it_meant', in: 0 }],
      outcome: `She says nothing for longer than you have ever known her to. "Good," says Liora at last. "I'd have hated it if it had been for barley." Then she comes around the table and holds on to you, and doesn't let go.` },
    { id: 'eat', label: 'Say nothing, and eat it', hint: 'She is waiting to see if you do.',
      effects: [], hidden: [{ flag: 'knows_price' }, { later: 'what_it_meant', in: 0 }],
      outcome: S => (thessaly(S) ? `Thessaly` : `Cook`) + ` has cut off the crusts, as if you were still nine. You always knew that you had been sick in the same winter as your mother. You thought that it was bad luck. You eat all of it, slowly, while she watches you.` },
  ],
});
decision({
  id: 'what_it_meant', kind: 'chain', title: 'What the lamp was for', scene: 'window', speaker: S => (thessaly(S) ? 'warden' : 'petitioner'), speakerName: S => (thessaly(S) ? 'Mother Thessaly' : 'Cook'), order: 1, urgent: true, long: true,
  text: S => `"Your mother had taken blankets to Lastlight, and was snowed in there, while you lay here dying," says ` + (thessaly(S) ? `Thessaly` : `Cook`) + `. "So every night your father put a lamp in the north window. It meant that you were still breathing. Every night she walked out to the last hill to look for it.\n"That's where she was standing when the fire took her warmth, to save you. They carried her home, and she lived nine more days. He told her every hour that you were alive."` +
    (flag(S, 'lamp_back') ? ` You put it out once, and then you put it back.` : flag(S, 'lamp_relit') ? ` You lit it again because he asked you to.` : flag(S, 'lamp_out') ? ` You put that lamp out, in your first winter.` : flag(S, 'lamp_gate') ? ` You had that lamp moved, in your first winter.` : ``),
  options: [
    { id: 'light', label: S => (flag(S, 'lamp') ? 'Turn it up as high as possible' : atGate(S) ? 'Put it back in the window' : 'Light it, now'), hint: 'She is out there, with all the others.',
      effects: [], hidden: [{ flag: 'lamp_relit', if: unlit }, { flag: 'lamp' }, { unflag: 'lamp_gate' }, { flag: 'lamp_known' }],
      outcome: S => (flag(S, 'lamp') ? `You fill it yourself and turn it up as high as it will go. Then you go and stand in front of it, in the window, so that she can see for herself that you are alive.`
        : atGate(S) ? `You take it down from the gate, and carry it up to the north window. You turn it up as high as it will go and stand in front of it, so that she can see that you are alive. Your sleeve begins to smoke. You stay where you are.`
        : `The wick is dry, and you burn your fingers. You turn it up as high as it will go and stand in front of it, so that she can see for herself that you are alive. Your sleeve begins to smoke. You stay where you are.`) },
    { id: 'hill', label: 'Ride out to the last hill', hint: 'Past your own guards, alone, toward the dead.',
      effects: [{ lords: -3,
      why: "Their ruler rode out alone, at night, toward the enemy." }], hidden: [{ flag: 'stood_on_hill' }],
      outcome: S => `At the top there is a place where the grass has never grown back, just big enough for two feet. You stand in it. From there you can see all of Cinderfell, and the castle, and ` +
        (flag(S, 'lamp') ? `one window with a light in it.` : atGate(S) ? `one small light at the gate.` : `all its dark windows. You can't tell which one it was.`) },
    { id: 'sister', label: 'Go and tell your sister', hint: 'She was seven that winter. Nobody told her either.', req: S => (home(S) ? null : "She isn't here."),
      effects: [], hidden: [{ inc: 'bond' }, { flag: 'liora_knows' }],
      outcome: `Liora looks at your face, puts down what she is doing, and comes. You tell her all of it at the north window, with your shoulders touching. Then you both look out. It's too dark to see the hill.` },
  ],
});
decision({
  id: 'the_wall', kind: 'story', title: 'The last evening on the wall', scene: 'wall', speaker: 'marshal', order: 0, urgent: true, fired: 'engine', long: true,
  text: S => {
    const l = wallLines(S, 3);
    return `This is the last evening before they come. You walk along the castle wall with {marshal} and look at the people who stayed.\n` + (l.length ? l.join('\n') : `You don't know their names, but all of them know yours. They make room for you to pass, and look at your hands, to see if they are shaking.`);
  },
  options: [
    { id: 'speak', label: 'Stop and talk to them', hint: "You won't get to the end before dark.",
      effects: [{ do: 'ready', k: 'folk', n: 8 }], outcome: `You are no good at it. You ask a boy if he has eaten, and he offers you half of his bread. It's dark when you get to the gate. Behind you they are arguing about who you talked to longest.` },
    { id: 'silence', label: 'Inspect everything yourself', hint: "You say nothing. They'll see that you know what you're doing.",
      effects: [{ do: 'ready', k: 'walls', n: 8 }], outcome: `You look at every gate, every fire basket and every pile of stones, and you move one bucket a few inches to the left. The word runs along the wall ahead of you: everything is in order.` },
    { id: 'post', label: 'Stand guard with them tonight', hint: 'You could be hurt, like anybody else up here.',
      effects: [{ do: 'ready', k: 'host', n: 8 }], hidden: [{ flag: 'took_post' }], outcome: `They give you the corner where the wind comes through, to see what you'll do. You stay in it. Around midnight a hot potato comes along the wall to you, from hand to hand, wrapped in a sock.` },
  ],
});
decision({
  id: 'last_fire', kind: 'story', title: 'They only want to get warm', scene: 'window', speaker: 'none', order: 0, urgent: true, fired: 'engine', long: true,
  text: S => {
    const where = S.flags.lamp ? `Your mother is standing in the snow under the north window, looking up at the lamp.`
      : S.flags.lamp_gate ? `Your mother has stopped at the gate, under the lamp, and won't come in.`
        : `Your mother is standing in the snow under the north window, looking up. It's dark.`;
    const down = gateBroken(S);
    const how = !wallHeld(S) ? `The gate is down. `
      : down ? `They broke the gate, and stopped in the yard. In the end Cook opened the door to them. `
        : gotIn(S) ? `They got over the wall, and stopped in the streets. In the end Cook opened the hall to them. `
          : `They stopped in front of the wall, and in the end Cook opened the gate to them. `;
    // one thing that you did, and who has come back about it
    const old = flag(S, 'pask_cold') && lit(S);
    const back = old ? `` : flag(S, 'one_shoe') ? ` By the door of the hall stands a woman with one shoe on.`
      : flag(S, 'wick') === 'lost' ? (flag(S, 'buckle_gone') ? ` Wick, the kitchen boy, is there, and Buckle is holding his coat.` : ` Wick, the kitchen boy, is standing at the kitchen door in his nightshirt.`)
        : flag(S, 'hal') ? (down ? ` Hal is lying where the gate was, so that nobody can put it back.` : ` Hal is lying across the gate, so that nobody can shut it.`) : ``;
    const more = { back, load: ` They have put down whatever they were carrying.` };
    const say = () => how + `Now the cold ones are in the hall and all down the stairs. They aren't fighting. They only want to get warm.` + more.load + more.back + `\nAll of them are looking at the fire, all but one. ` + where +
      (old ? ` Old Pask is on his ladder beside her, filling it.` : ``) + (flag(S, 'left_shoes') ? ` She is carrying the shoes that you left for her.` : ``) +
      (home(S) ? ` "Mama," says Liora. She hasn't used that word since she was seven.` : ` "Mama," you say. You haven't used that word since you were nine.`);
    for (const k of ['load', 'back']) if (say().split(/\s+/).length > 95) more[k] = ``;      // a reign that did everything has too much to tell here
    return say();
  },
  options: [
    { id: 'go', label: 'Go out to her', hint: "She won't know who you are.",
      effects: [], hidden: [{ flag: 'stood_with_her' }, { later: 'last_choice', in: 0 }],
      outcome: S => (S.flags.lamp || S.flags.lamp_gate ? `You stand next to her in the snow. She doesn't turn her head. But after a while, without taking her eyes off the lamp, she moves over a little, the way people do on a bench, to make room for you.`
        : `You stand next to her in the snow. She doesn't turn her head. She is watching the dark window, as if somebody had told her to wait for it. "I'm here," you say. "It's me. I'm alive." She goes on looking up.`) },
    { id: 'send', label: S => (home(S) ? 'Let Liora go out to her' : 'Stay here with the fire'), hint: S => (home(S) ? 'One of you has to stay with the fire.' : 'Your hall is full of them, and they are waiting.'),
      effects: [], hidden: [{ inc: 'bond' }, { flag: 'hat_given', if: home }, { later: 'last_choice', in: 0 }],
      outcome: S => (home(S) ? `Liora walks right through the middle of them, saying "excuse me". One step away from your mother she stops, and doesn't know what to do with her hands. In the end she takes off her own hat, puts it on your mother's head, and ties it under her chin.`
        : `They make way for you, all across the hall. A child without any shoes is standing nearest to the fire. When you come close, she stops looking at it. She looks at your hands instead, to see what you will do.`) },
  ],
});
decision({
  id: 'last_choice', kind: 'chain', title: 'The last miracle', scene: 'hearth', speaker: 'none', order: 0, urgent: true,
  text: `Thousands of frozen people are standing in your hall. The fire has never burned so high, and your crown is hot from it. It will do one more thing for you tonight, anything you want.\nBut you know how it works. It will take the warmth for it from whoever is coldest. So before you ask it for anything, you have to decide who pays.`,
  options: [
    { id: 'candles', label: 'Ask every house to share the cold', hint: 'A little cold in every home, every winter, forever. They could say no.', req: S => shut(S),
      effects: [], hidden: [{ later: 'they_answer', in: 0 }], outcome: `You send riders to every great house with one question. Will you be a little colder, every winter, so that nobody has to freeze? Then you stand in your hall, among the cold ones, and wait to see who answers.` },
    { id: 'give', label: 'Warm them all, and pay yourself', hint: S => (flag(S, 'burned_page') ? 'Be the coldest yourself, as in the page you burned. It will kill you.' : flag(S, 'ansel_went') ? 'Be the coldest yourself, as Ansel was. It will kill you.' : flag(S, 'knows_bargain') ? 'As the first kings did: the cold kills you, and nobody else.' : 'You must be the coldest one of all. It will kill you.'),
      effects: [], hidden: [{ later: 'who_burns', in: 0 }], outcome: `You ask it to warm every one of them. It has never been asked for so much. The whole hall turns gold. Then the fire turns toward the door, like a hound that smells something, and sets off to find whoever is coldest. You run out ahead of it.` },
    { id: 'out', label: 'Put the fire out for good', hint: S => (!flag(S, 'knows_price') ? 'Everybody it ever healed gets the red sleep again.' : flag(S, 'liora_fire') && home(S) ? 'Everybody it ever healed gets the red sleep again. Liora. And you.' : 'Everybody it ever healed gets the red sleep again. You are one of them.'),
      effects: [], hidden: [{ end: 'quenched' }], outcome: `"Bring buckets," you say. Nobody asks what for. They have been waiting for three hundred years for somebody to say it.` },
    { id: 'feed', label: 'Let the fire take them all', hint: 'All of them, your mother too, and everyone who still lives up north.', req: S => (feedable(S) ? null : 'The fire turns away from your hand. You never taught it to obey you.'),
      effects: [], hidden: [{ end: 'tyrant' }], agenda: null, outcome: `The fire has been waiting for this. It leans toward you, like a dog that knows its name.` },
  ],
});
// what came back with the riders: at most three who said yes, and the one who didn't
const YES = {
  varkald: S => (flag(S, 'ulric_dead') || flag(S, 'ulric_jailed') ? `"Cold?" said Runa of Varkald. "Has your {ruler} ever been up here? Yes, of course."` : `Baron Ulric said yes before the rider had finished. Then he asked what the question was.`),
  dravane: () => `Queen Seraphine said yes. "One more blanket for everybody," she said. "Is that really all it ever was?"`,
  hollin: () => `Thane Rowan's forest people said yes. They have been cold for three hundred years, and would be glad of the company.`,
  lanternford: () => `The city of Lanternford voted yes, twenty to nothing. They counted again, because that has never happened before.`,
  stonekin: () => `The Stonekin, the miners, sent back a stone with one word cut in it: "Yes."`,
  fens: () => `"Nobody ever asked me for anything before," said Cutter Maud, the robber queen. "They only sent soldiers. Yes."`,
  merrow: () => `"At what interest?" asked Lady Ysolde of the bank. There isn't any. She had to sit down. Then she said yes.`,
  sarn: S => (flag(S, 'malachar_held') || flag(S, 'malachar') === 'stays' ? `In Sarn there was nobody left to tell them what to say. They stood about in the square. Then they all put up their hands.`
    : `The Luminary had always been sure that his people would say no. He asked them, for the first time, and they said yes.`),
};
const NO = {
  varkald: `But Varkald, your neighbour, says no. They have blocked the road, and are burning everything they have to keep warm.`,
  dravane: `But Queen Seraphine says no. The rider thinks that she was crying. It was snowing, so he can't be sure.`,
  hollin: `But nothing has come back from the forest. The rider saw a light in there, and then somebody put it out.`,
  lanternford: `But the city of Lanternford voted no, by one vote. The man who cast it is on his way here on foot, to say that he's sorry.`,
  stonekin: `But the Stonekin, the miners, sent the stone back with nothing on it.`, fens: `But Cutter Maud, the robber queen, kept the rider's horse, and will think about it.`,
  merrow: `But the Merrow Bank says no, in a very polite letter.`, sarn: `But the city of Sarn says no. They have locked their doors, and are making their own fire bigger.`,
};
decision({
  id: 'they_answer', kind: 'chain', title: 'What the houses answer', scene: 'dawn', speaker: 'none', order: 0, urgent: true, long: true, cause: false,
  text: S => {
    const no = refuser(S), l = willing(S).slice(0, 3).map(h => YES[h](S)), all = () => [`You asked every house to share a little of the cold. Before dawn the riders come back, one after another.`].concat(l, no ? [NO[no]] : []).join('\n');
    while (l.length > 2 && all().split(/\s+/).length > 92) l.pop();
    return all();
  },
  options: [
    { id: 'ask', label: S => (refuser(S) ? 'Share it among those who said yes' : 'Share it among all of them'), hint: S => (refuser(S) ? 'It will be a little colder, for them.' : 'You light a candle, and pass it on, until every house has one.'),
      effects: [], hidden: [{ end: 'candles' }],
      outcome: `You light one candle at the great fire, and give it to the person next to you, who lights the next one. When everybody in the hall has a candle, you can all see your own breath. You wait for the rest of the price. There isn't any more.` },
    { id: 'take', label: S => (refuser(S) ? 'Take it from all of them anyway' : 'Take the first cold yourself'), hint: S => (refuser(S) ? 'Those who said no would never find out. It would be so easy.' : 'The fire has given more to you than to anybody.'),
      effects: [], hidden: [{ flag: 'candles_taken', if: S => !!refuser(S) }, { end: 'candles' }],
      outcome: S => (refuser(S) ? `You don't tell the riders. That night, a long way off, in the houses that said no, people turn over in bed and pull up their blankets. They think that it's the weather.`
        : `You thought that it would hurt. It's about as cold as getting out of bed on a winter morning. Your mother died so that you could live, and shared out among everybody, this is all it costs. You have to sit down on the step.`) },
  ],
});
decision({
  id: 'who_burns', kind: 'chain', title: 'You have to be the coldest', scene: 'window', speaker: S => (home(S) && bond(S) >= 3 ? 'liora' : 'none'), order: 0, urgent: true, long: true,
  setup: () => ({}),
  text: S => (home(S) && bond(S) >= 3
    ? `The fire is coming to take whoever is coldest, and you want it to be you. But your sister Liora has got there first. She is standing ` + (atGate(S) ? `at the gate` : `under the north window`) + ` in her socks, in the snow. She has given her cloak away.\n` +
      (flag(S, 'liora_knows') ? `"You've had your turn," she says, with her teeth chattering. "Mother paid for you. Now it's mine. ` + hat(S)
        : flag(S, 'owes_nut') ? `"I owe you one, remember?" she says, with her teeth chattering. "I've been saving it up. ` + hat(S)
          : `"Whoever takes the last nut pays," she says, with her teeth chattering. "It needs one of us. It doesn't say which one. ` + hat(S))
    : `The fire is coming to take whoever is coldest, and it has to be you. So you give your hat to the man with the bricks. You sit down in the snow, pull off your boots, and give those away too. ` + (chose(S, 'his_coat') === 'wear' ? `You put your father's old coat around your mother's shoulders. She turns her face into the collar.` : `You put your cloak around your mother's shoulders, and close the pin.`) +
      `\n"King gave his hat, king gave his shoe." You used to skip to that rhyme. You never knew what it was about.`),
  options: [
    { id: 'go', label: S => (home(S) && bond(S) >= 3 ? 'Put your own cloak on her' : 'Sit down next to her'), hint: S => (home(S) && bond(S) >= 3 ? 'Then you are the coldest. The fire will take you.' : 'And wait for the fire to find you.'), effects: [], hidden: [{ end: 'kindling' }],
      outcome: S => (home(S) && bond(S) >= 3
        ? `She fights you for it, but her hands are too cold to undo the pin. You pull off your boots. Then you feel the fire coming around the corner of the house, looking for whoever is coldest. "Here," you say.`
        : `It's very cold, and then it's colder. Then you feel the fire coming around the corner of the house, looking. ` + (flag(S, 'ansel_went') || chose(S, 'by_heart') ? `Only Ansel has ever waited for it like this.` : `In three hundred years it has never found anybody who was waiting for it.`) + ` "Here," you say.`) },
    { id: 'let', label: S => (home(S) && bond(S) >= 3 ? 'Let your sister do it' : 'Go back inside'), hint: S => (home(S) && bond(S) >= 3 ? 'You will live, and rule. Liora will die.' : 'You could still save yourself.'), req: S => (home(S) && bond(S) >= 3 ? null : "It's too late. You have given everything away."),
      effects: [], hidden: [{ flag: 'liora_burned' }, { liora: 'dead' }, { end: 'kindling' }],
      outcome: `She looks surprised. Then she nods, as if you had finally learned to count. You go back and stand in the doorway. In the dark you feel the fire go past you, very close, the way a big dog goes past. It doesn't stop.` },
  ],
});

// what stands between a ruler and the best ending, as a sentence about what they did, or null
function shut(S) {
  const f = S.flags, houses = S.houses || {};
  const friends = Object.keys(houses).filter(h => houses[h].alive !== false && (houses[h].status === 'ally' || houses[h].status === 'vassal')).length;
  const broken = (S.oaths || []).filter(o => o.status === 'broken').length;
  if (!f.told_realm && !f.crowns_told) return 'The other rulers would have to know what the fires do. You never told them.';
  if (!knowsCompany(S)) return 'You would have to know how to keep the cold ones warm without the fire. You never found out.';
  if (friends < 3) return 'At least three other houses would have to share the cold with you. ' + ['None of them is your friend', 'Only one of them is your friend', 'Only two of those houses are your friends'][friends] + '.';
  if (broken > 1) return 'They would have to trust your word, and you have broken it ' + (['', '', 'twice', 'three times'][broken] || 'too often') + '.';
  if (S.honor < 55) return 'They would have to trust your word, and nobody does that any more.';
  if ((S.ashOwn || 0) > 60) return 'Your fire is too big to be shared. You fed it for too long.';
  return null;
}
function feedable(S) {
  return !!(S.flags.chose_fire || S.flags.sarn_path || (S.ashOwn || 0) > 60 || (S.prov && S.prov.solmere && S.prov.solmere.owner === 'player'));
}
