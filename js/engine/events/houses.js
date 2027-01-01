// The powers on the map, as people. Kind 'house': about every third season the court draws one whose `when` is true.
// Invented names begin with O or R. After the last line of dashes: six cards that any of several houses may bring, each in its own voice.
import { decision, wall } from '../events.js';
import { HOUSE, standsIn } from '../data/houses.js';
import { chose, flag, home, owns, rel, revealed, seen, status, winter } from '../data/storylib.js';

const calm = (S, h) => !!status(S, h) && status(S, h) !== 'war' && !(h === 'sarn' && standsIn(S, h));          // nobody at Dawnspire has presents for whoever holds the Luminary
const loose = (S, h) => ['peace', 'truce'].indexOf(status(S, h)) >= 0;
const between = (S, a, b) => S.t >= a && S.t <= b;
const owed = S => (S.debt && S.debt.owed) || 0;
// dismissed after the Feast if it was the bank's knife, and taken on again under another name (see bank_call)
const clerk = S => (S.traitor && S.traitor.seat === 'chancellor' && S.traitor.struck ? 'Swallow' : 'Sallow');
const paid = S => !!S.traitor && S.traitor.seat === 'chancellor' && !!(S.traitor.exposed || S.traitor.struck);          // you know that the bank paid for your father's murder
const baron = S => calm(S, 'varkald') && !flag(S, 'ulric_dead') && !flag(S, 'ulric_jailed');
const mourns = S => chose(S, 'ulric_son') === 'desk' && S.t <= seen(S, 'ulric_son') + 3;          // he thinks that his only son has drowned: no feast until he knows better

// ---------------------------------------------------------------------------------------- Varkald: dinner
decision({
  id: 'ulric_table', kind: 'house', act: [1, 2], title: 'A blood oath with the Baron', scene: 'feast', speaker: 'varkald', speakerName: 'Baron Ulric, your neighbour',
  when: S => between(S, 3, 24) && baron(S) && loose(S, 'varkald') && rel(S, 'varkald') > -60 && !mourns(S),
  text: S => `${owns(S, 'tollgate') ? 'You took a town from Baron Ulric of Varkald. Now there is peace, and you are his guest. In' : 'Baron Ulric of Varkald taxes your road and wants your land. Tonight you are his guest, and in'} his castle even guests pay toll at every door. A small boy writes it down on a slate.\nAfter dinner the Baron, drunk and happy, wants to swear a blood oath with you, in front of everybody. He has sent for a knife. "I never had a brother," he says. "I always had to fight with strangers."`,
  options: [
    { id: 'pay', label: 'Pay your bill and go home', hint: 'No oath. You pay for every door that you went through.',
      effects: [{ gold: -14, scale: true }, { rel: 11, house: 'varkald' }],
      outcome: `You put all the money on the table, and the Baron forgets about the knife. No guest has ever paid him without shouting. He walks you to your horse with a torch and helps you up. "That was free," he says, and wipes his eyes.`,
      council: { chancellor: ["He'll be happy. Nobody has ever paid him without a fight.", "He'll be insulted. You don't hand money to a man who calls you brother.", "The Baron loves a paid bill more than any brother."] } },
    { id: 'query', label: 'Ask to see the bill', hint: 'It puts off the oath. You would count pennies in front of everybody.',
      effects: [{ rel: 6, house: 'varkald' }, { commons: 3,
      why: "Every farmer who has paid that toll tells the story." }, { lords: -4,
      why: "Lord Denholm heard you argue with a child about pennies." }],
      advocate: 'chancellor', outcome: `The Baron reads the slate, moving his lips. The toll is one coin a door. The boy writes down two, and keeps one. The hall goes quiet. Then the Baron picks the boy up and kisses him. "And my own son reads books," he says.`,
      council: { chancellor: ["We'll find a mistake in it. A small boy wrote it.", "It will be correct. Nobody is more careful about tolls than the Baron.", "The Baron can hardly read. The boy had been charging double, and keeping half."] } },
    { id: 'swear', label: 'Swear the blood oath', hint: 'A cut in the palm, and peace on the border.',
      effects: [{ pact: 'varkald' }, { commons: -6,
      why: "He goes on taking toll from them, and now you call him brother." }],
      advocate: 'marshal', outcome: `You cut your palms and shake on it. In the morning neither of you knows what you swore, but the boy wrote it down. You will keep the peace, and whoever lives longer will sing at the other one's funeral. "Something loud," says the Baron.`,
      council: { marshal: ["He will keep the peace. He will also go on robbing our farmers.", "Once he is your brother, he will leave our farmers alone.", "The Baron promised not to attack you. Nobody said anything about tolls."] } },
    { id: 'sing', label: 'Sing him a song instead', hint: 'It puts off the oath. You would have to climb on the table.',
      effects: [{ rel: 5, house: 'varkald' }, { dread: -3,
      why: "It's hard to fear somebody who has danced between the plates." }],
      outcome: `You climb onto the table and sing a rude old song. The hall goes quiet, because it is about the Baron's grandfather. Then the Baron climbs up beside you and sings one about yours. It has nine verses. By the fifth you are singing along.`,
      council: { whisperer: ["He will love it. But nobody in that hall will be afraid of you afterwards.", "He will be insulted. That's no way for a {ruler} to behave.", "The Baron sings on tables himself. He had never met another ruler who did."] } },
  ],
});

// ---------------------------------------------------------------------------------------- Varkald: the only son
decision({
  id: 'ulric_son', kind: 'house', act: [1, 2], title: 'The Baron\'s son has run away', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Osgar, Baron Ulric\'s only son',
  when: S => between(S, 4, 21) && baron(S),
  text: `Osgar, the only son of your neighbour Baron Ulric, is hiding in your kitchen. His father told him to throw an old farmer off their toll bridge, because the man couldn't pay. Osgar threw his spear in the river instead, and ran.\nThe Baron has found the spear. He thinks his son has drowned, and he has been searching the river all night. "Hide me," says Osgar. "I want to build bridges, not guard them."`,
  options: [
    { id: 'desk', label: 'Hide him and let him learn', hint: 'You gain a builder. His father will mourn him, until he finds out.',
      effects: [{ rel: -9, house: 'varkald',
      why: "He has heard that you didn't send one man to help him search the river." }, { mat: 10, scale: true,
      why: "Osgar mends what your builders would have thrown away." }], hidden: [{ later: 'osgar_ransom', in: 3 }],
      advocate: 'chancellor', outcome: `Osgar gets a desk and all your books. On Sunday, while his father buries an empty coffin, Osgar builds you a bridge out of bread, to show how it stands. It falls into the milk. He goes white. "Was anybody on it?" he asks.`,
      council: { chancellor: ["He'll save us a lot of timber. His father will take it very badly.", "The Baron will be glad to be rid of him. The boy can't even rob a farmer.", "The Baron buried an empty coffin and wept over it. He loves that boy."] } },
    { id: 'books', label: 'Send him home with your books', hint: 'The Baron gets his son back. Osgar can learn from them in secret.',
      effects: [{ rel: 3, house: 'varkald',
      why: "He believes that his son swam ashore, and he thanks you for sending him home." }, { honor: -2, why: "You helped a boy to lie to his father." }], hidden: [{ later: 'osgar_bridge', in: 4 }],
      outcome: `Cook wraps five books about bridges in waxed cloth and ties them under Osgar's shirt. Then she empties a bucket of water over his head, so that he can say he swam ashore. His father weeps for joy, and gives him a new spear.`,
      council: { whisperer: ["The boy will read them at night. One day his father will find out.", "The Baron will find the books within a week, and burn them.", "The Baron did find one of them. But by then the bridge was already built.", 'osgar_bridge'] } },
    { id: 'tell', label: 'Tell his father where he is', hint: 'He is searching the river for his son. Osgar trusted you.',
      effects: [{ rel: 13, house: 'varkald' }, { honor: -5, why: "Osgar had trusted you." }], hidden: [{ later: 'osgar_crack', in: 5 }],
      advocate: 'marshal', outcome: `The Baron comes with thirty riders, wet to the chest. He takes his son's face in both hands and can't speak. Then he ties him to a horse. Osgar doesn't look at you. On the table lies your book about bridges, with a straw to mark his page.`,
      council: { marshal: ["The Baron will be in our debt. His son will never trust you again.", "Osgar will thank us one day. Every boy runs away once.", "Osgar wasn't playing. He asked you to hide him, and you sent for his father."] } },
  ],
});
decision({
  id: 'osgar_ransom', kind: 'chain', title: 'The Baron calls you a kidnapper', scene: 'field', speaker: 'varkald', speakerName: 'Baron Ulric, your neighbour',
  when: S => baron(S),
  text: `Baron Ulric's son Osgar ran away, and you hid him, so that he could learn to build bridges. His father buried an empty coffin. Now he knows better, and he is so ashamed that he tells everybody you kidnapped the boy.\nToday he stands at your gate with a chest of gold, and begs you to take it as a ransom for his son. "Don't make me tell them that he left me," he says.`,
  options: [
    { id: 'take', label: 'Take the ransom', hint: 'Gold for you. Osgar goes home, and the lie becomes true.',
      effects: [{ gold: 75, scale: true, sure: true }, { rel: 9, house: 'varkald' }, { honor: -5,
      why: "You took money for a boy who had come to you for help." }],
      advocate: 'chancellor', outcome: `The Baron hugs his son, puts him on a horse, and asks you for a receipt, so that he can show it to everybody. Osgar reads the sum. "You could have built a bridge and a half with that," he tells his father. Nobody answers.`,
      council: { chancellor: ["He'll pay it all, and thank us. The boy will see that he has been sold.", "Osgar will be proud that his father paid so much for him.", "Osgar counts in bridges. For that money he could have built one and a half."] } },
    { id: 'show', label: 'Show him what Osgar has built', hint: 'A bridge made of firewood. If it holds the Baron, Osgar may stay.',
      effects: [{ rel: 6, house: 'varkald' }, { lords: -4, why: "They had wanted the gold." }, { commons: 3,
      why: "Everybody in the yard has seen the bridge, and every village wants one." }], hidden: [{ flag: 'osgar_stays' }],
      outcome: `Osgar has built a bridge of firewood between two benches, without a single nail. He asks his father to stand on it. The Baron is a heavy man, but it holds. "What do you charge for it?" he asks. "Nothing," says Osgar. The Baron goes home alone.`,
      council: { marshal: ["The boy knows his work. If it holds, the Baron will give in.", "It will break under him. That man weighs as much as a horse.", "Osgar had tested it with Cook and three sacks of flour."] } },
    { id: 'no', label: 'Shout that you will never free him', hint: 'Then it was a kidnapping, for all the world to hear. Osgar stays.',
      effects: [{ dread: 3 }, { lords: 4,
      why: "They have waited years for somebody to shout at Varkald from that wall." }, { rel: -4, house: 'varkald',
      why: "He has to go on being angry with you for a while, or his men will wonder." }], hidden: [{ flag: 'osgar_stays' }],
      outcome: `You shout from the wall that no gold on earth will buy the boy back. The Baron is delighted. He curses you for an hour, in front of his men. Then he rides up close and lowers his voice. "Is his room dry?" he asks.`,
      council: { whisperer: ["It sounds mad, but he'll love it. He can keep his pride.", "He'll take it as an insult, and come back with his army.", "The Baron wanted a son who had been stolen, not one who had run away."] } },
  ],
});
decision({
  id: 'osgar_bridge', kind: 'chain', title: 'The bridge built by night', scene: 'field', speaker: 'varkald', speakerName: 'Baron Ulric, your neighbour',
  when: S => baron(S),
  text: `Last year you sent Osgar home to his father, Baron Ulric, with your books about bridges under his shirt. In secret, at night, Osgar has built a free bridge over the river, half a mile above his father's toll bridge. Now nobody pays the Baron any more.\nThe Baron is waiting for you beside it, with forty men. He has found one of the books, with your seal in it. "Is this yours?" he asks.`,
  options: [
    { id: 'own', label: 'Admit that it is your book', hint: 'You helped his son to ruin him, and he has forty men.',
      effects: [{ honor: 5 }, { commons: 5 }, { rel: -6, house: 'varkald',
      why: "He is proud of his son, but he still misses his tolls." }],
      outcome: `The Baron nods. He has read it, with his chaplain's help. Last night he walked to the middle of the bridge and jumped up and down, and it didn't even creak. "My boy built that," he says, and hides his face behind the book. The bridge stays.`,
      council: { marshal: ["He won't fight over a book. He's too proud of that bridge.", "He has forty men with him. If you tell him that, he'll attack.", "The Baron knew the answer before he asked. He only wanted to see if you would lie."] } },
    { id: 'deny', label: 'Say you have never seen the book', hint: "You keep out of it. Osgar's bridge has to manage without you.",
      effects: [{ rel: 5, house: 'varkald' }, { honor: -5, why: "It had your seal in it." }, { commons: -3 }],
      outcome: `Twelve men try for a week to pull the bridge down, and get one handrail off. So the Baron puts a toll gate on it, and the farmers pay again. "When the river is high," his sergeant says, "it's the only bridge I'd stand on."`,
      council: { whisperer: ["He'll believe you, and take it out on the bridge.", "He won't believe a word. Your seal is in that book.", "The Baron wanted to believe you. He doesn't have many friends."] } },
    { id: 'toll', label: 'Put your own toll on it', hint: 'Half of it stands on your side. The farmers pay again.',
      effects: [{ gold: 45, scale: true }, { rel: -8, house: 'varkald' }, { commons: -6 }],
      outcome: `Now there are two tolls on the bridge, yours at one end and the Baron's at the other. The farmers go back to wading through the river. One night somebody sees a light a mile further up, and hears hammering. Osgar is building another bridge.`,
      council: { chancellor: ["There is good money in it. Everybody who has to pay will hate it.", "People will pay gladly. It's the best bridge on the river.", "They had crossed it for nothing for months. They would rather get wet than pay again."] } },
  ],
});
decision({
  id: 'osgar_crack', kind: 'chain', title: 'The bridge is going to fall', scene: 'window', speaker: 'petitioner', speakerName: 'A letter from the Baron\'s son',
  when: S => baron(S),
  text: `You told Baron Ulric, your neighbour, where his runaway son Osgar was hiding. The Baron put him in the front line to make a man of him, and he lost his right hand. Now he has written to you with the left.\nThere is a deep crack in his father's toll bridge, which your farmers cross every day. The Baron laughs about it. "I'm telling you," writes Osgar, "because you are good at passing things on."`,
  options: [
    { id: 'mend', label: 'Pay to have it mended', hint: 'It isn\'t your bridge. But they are your farmers.',
      effects: [{ gold: -50, scale: true }, { commons: 6,
      why: "It's their way to market, and they know who paid for it." }, { honor: 3 }],
      outcome: `Your masons mend the bridge in three weeks. It would have fallen in four. The Baron sends you a goose, and a bill for the days when nobody could pay him toll. Osgar sends nothing. He didn't do it for you.`,
      council: { chancellor: ["It will cost us, and the Baron won't even say thank you.", "He'll pay us back. It's his bridge.", "The Baron has never in his life paid for anything that he could send a bill for."] } },
    { id: 'shut', label: 'Close your end of the bridge', hint: 'Your farmers must wade through the river. The Baron will go on crossing.',
      effects: [{ commons: -5 }, { rel: -5, house: 'varkald',
      why: "You knew about the crack, and you closed only your own end." }, { power: -1, house: 'varkald' }],
      advocate: 'marshal', outcome: `Your farmers wade through the river and curse you. One night a company of the Baron's soldiers marches onto the bridge. Osgar runs after them with a lantern. They laugh. The bridge falls when they reach the middle. Osgar has one hand. He pulls out one man.`,
      council: { marshal: ["Our farmers will curse you. And that bridge will fall with somebody on it.", "He'll have to mend it now. Nobody marches over a bridge with a crack in it.", "The Baron had laughed at the crack. He marched a whole company over it at night."] } },
    { id: 'fetch', label: 'Bring Osgar here to mend it', hint: 'He knows how. You would be taking him from his father.',
      effects: [{ gold: -25, scale: true }, { rel: -8, house: 'varkald',
      why: "You have taken his son away from him again." }, { commons: 3,
      why: "Your farmers can cross the bridge again without praying first." }], hidden: [{ flag: 'osgar_stays' }],
      outcome: `Osgar sits in the kitchen, where he sat the first time. He keeps the empty sleeve under the table. You begin to say you are sorry. "I need a boat, a rope, and somebody with two hands," he says. In three weeks the bridge is safe.`,
      council: { whisperer: ["His father will call it a kidnapping. But the bridge will be safe.", "He won't come. He hates you for what you did to him.", "Osgar hasn't forgiven you. He came because people cross that bridge every day."] } },
  ],
});

// ---------------------------------------------------------------------------------------- Merrow: eight ships
decision({
  id: 'merrow_storm', kind: 'house', act: [1, 2, 3], title: 'Lady Ysolde needs money', scene: 'harbour', speaker: 'merrow', speakerName: 'Lady Ysolde, who owns the bank',
  when: S => between(S, 7, 29) && calm(S, 'merrow') && !flag(S, 'bank_broke') && owns(S, 'harrowdale') && S.res.gold >= 110,
  text: S => `Lady Ysolde of Merrow owns the bank, and ${paid(S) ? 'you know that she paid for your father\'s murder' : owed(S) >= 200 ? 'you owe her a fortune' : owed(S) > 0 ? 'you still owe her money' : 'your father owed her a fortune'}. Last night a storm sank eight of her ships. For the first time in her life she needs a loan. She has come to you for it, with the sea still wet on her sleeves.\nShe has brought the contract. It is the same one that your father signed, at fourteen percent. "I believe I sign at the bottom now," she says.`,
  options: [
    { id: 'rates', label: 'Lend it at her own rate', hint: 'Fourteen percent. It almost ruined your father.',
      effects: [{ gold: -100, scale: true }, { rel: 4, house: 'merrow' }], hidden: [{ later: 'storm_paid', in: 4 }],
      advocate: 'chancellor', outcome: `Lady Ysolde signs, writes the date, and asks for a copy. "Fourteen percent," she says slowly. "People have always told me that it was a lot. I thought that they were exaggerating."`,
      council: { chancellor: ["She'll pay it all back, to the day. Somebody else will suffer for it.", "She'll never be able to pay fourteen percent. In a year we'll own the bank.", "Lady Ysolde can always pay. She took the money from the widows of her sailors.", 'storm_paid'] } },
    { id: 'free', label: 'Give her the money', hint: S => (paid(S) ? 'A gift, to the woman who had your father killed.' : 'A gift. The richest bank in the land would owe you.'), agenda: 'merrow',
      effects: [{ gold: -100, scale: true }, { rel: 20, house: 'merrow' }, { lords: -3,
      why: "They pay her fourteen percent, and nobody gives them presents." }], hidden: [{ later: 'storm_queue', in: 2 }],
      outcome: `Lady Ysolde puts down her pen. "And what do you want for it?" she asks. Nothing, you tell her. She asks again, and you tell her again. "We have no contract for that," she says at last, and asks for a glass of water.`,
      council: { chancellor: ["She'll be grateful. But people will ask why a bank needs a present.", "The whole coast will trust her bank again, and she'll never forget who helped her.", "People began to wonder why a bank needs gifts. Then they wanted their savings back.", 'storm_queue'] } },
    { id: 'sink', label: 'Refuse to help her', hint: 'She has never had mercy on anybody who was late.',
      effects: [{ rel: -14, house: 'merrow' }, { power: -1, house: 'merrow' }, { lords: 5,
      why: "Every one of them owes her money, and has waited for this day." }], hidden: [{ later: 'storm_sold', in: 2, if: S => owed(S) > 60 && calm(S, 'fens') }],
      advocate: 'marshal', outcome: `Lady Ysolde isn't surprised. "I would have said the same," she says, and takes the contract with her, because paper costs money. From the window you see her in the yard. She has taken off her rings and counts them in her palm.`,
      council: { marshal: ["She'll have to send some of her soldiers home. She won't forget who refused her.", "She'll be back tomorrow, and she'll beg.", "Lady Ysolde sold her rings and sent soldiers home. She has never begged in her life."] } },
  ],
});
decision({
  id: 'storm_paid', kind: 'chain', title: 'Where her money came from', scene: 'council', speaker: 'merrow', speakerName: 'Lady Ysolde, who owns the bank',
  when: S => calm(S, 'merrow'),
  text: `A year ago a storm sank Lady Ysolde's ships, and you lent her money at fourteen percent. Today she pays it back. The interest is in a separate bag, with a note to say where she got it.\nHer sailors had been paid in advance, and then they drowned. So she made two hundred widows pay back the wages for every day their husbands were dead. One widow has written beside her name: "Sorry that it isn't more."`,
  options: [
    { id: 'keep', label: 'Keep the money', hint: 'By law it is yours. People will hear where it came from.',
      effects: [{ gold: 150, scale: true, sure: true }, { honor: -7,
      why: "You knew who had paid it, and you kept it." }, { commons: -3,
      why: "In the harbour they know whose pennies those were." }],
      advocate: 'chancellor', outcome: `{chancellor}, your chancellor, needs all night to count it, because it is nearly all pennies. Some of them had been sewn into a dress or a mattress, for bad times, and there is still thread on them. The sum is correct.`,
      council: { chancellor: ["The sum will be right. People will find out where it came from.", "Nobody will ask where it came from. Money is money.", "There was still thread on the pennies. Everybody who touched one knew."] } },
    { id: 'round', label: 'Give it back to the widows', hint: 'Your men do it in front of her own bank. She loses face.',
      effects: [{ gold: 100, scale: true, sure: true }, { commons: 6 }, { rel: -5, house: 'merrow' }],
      outcome: `Your cart goes from door to door through Heron's Quay, her harbour town, and every widow gets her money back. A clerk from the bank walks behind it with a pen. Each widow has to sign. The bank charges a penny for the signature.`,
      council: { whisperer: ["The widows will bless you. Lady Ysolde will look cruel in her own town.", "Lady Ysolde won't mind. It isn't her money any more.", "Your cart stopped at every door in her own town, and everybody saw who had taken the money."] } },
    { id: 'read', label: 'Read her all the names', hint: 'She has to listen, and take the bag back. She will hate you.',
      effects: [{ gold: 100, scale: true, sure: true }, { honor: 5 }, { rel: -10, house: 'merrow' }],
      outcome: `Lady Ysolde sits through two hundred names with her hands in her lap. Then you push the bag back across the table. "The dead go on paying," she says. "It's in every contract that we write. It was in your father's, too. You have been paying for him ever since."`,
      council: { liora: ["She'll listen to all of it, and she won't be sorry. But she'll hate you for it.", "She'll be ashamed. Nobody can hear two hundred names and feel nothing.", "Lady Ysolde had read all those names before. She had signed the bills."],
      whisperer: ["She has read that list before. She'll never forgive you for the lesson."] } },
  ],
});
decision({
  id: 'storm_queue', kind: 'chain', title: 'Everybody wants their money back', scene: 'harbour', speaker: 'merrow', speakerName: S => `Mister ${clerk(S)}, the bank's clerk`,
  when: S => calm(S, 'merrow') && !flag(S, 'bank_broke'),
  text: S => `Half a year ago you gave Lady Ysolde money for her bank, as a gift. People began to wonder why a bank needs gifts. Now her whole harbour town stands in line to get its savings back.\nNo bank keeps that much money in its vault. By tomorrow it will be empty, and whoever is last loses everything. Her clerk, Mister ${clerk(S)}, begs you to help. "The bank is perfectly safe," he says, and begins to cry.`,
  options: [
    { id: 'chest', label: 'Pretend to bring more gold', hint: 'You carry a heavy chest past them all. It is full of horseshoes.',
      effects: [{ rel: 16, house: 'merrow' }, { honor: -4,
      why: "You lied to a whole town with a box of horseshoes." }],
      outcome: S => `You and Mister ${clerk(S)} carry the chest past the whole line. He writes you a receipt for two thousand gold, and his hand only shakes at the last zero. By evening everybody has gone home. Lady Ysolde keeps one of the horseshoes on her desk.`,
      council: { whisperer: ["If nobody looks into the chest, it will work. Fear goes as fast as it comes.", "Somebody will look into the chest, and then it's over for both of you.", "The bank's own clerk had signed for it, in front of everybody. After that nobody asked to look."] } },
    { id: 'bill', label: 'Say it was only a loan', hint: 'Send her a shameless bill. People trust greed more than gifts.',
      effects: [{ gold: 95, scale: true, sure: true }, { rel: 3, house: 'merrow' }, { commons: -3,
      why: "They liked you better when you gave presents." }],
      advocate: 'chancellor', outcome: S => `Mister ${clerk(S)} reads your bill aloud from the steps of the bank: fourteen percent, to be paid at once. You can hear the whole harbour breathe out. So it was only business, they say, and go home. Lady Ysolde pays. Under the sum she has written, "Thank you."`,
      council: { chancellor: ["They'll believe it. They know greed when they see it, and it calms them.", "It will make everything worse. Now they'll know that she needed money.", "Nobody is afraid of a loan. It was the present that had frightened them."] } },
    { id: 'join', label: 'Take your gift back', hint: 'You get most of it, if you are quick. It may finish the bank.',
      effects: [{ gold: 70, scale: true, sure: true }, { rel: -18, house: 'merrow' }, { power: -1, house: 'merrow' }],
      outcome: `Your guards push to the front of the line, and {chancellor}, your chancellor, carries your gold home. Everybody has seen it, and by evening the line is twice as long. Lady Ysolde has to dismiss a company of soldiers to pay them all. She knows who was first.`,
      council: { marshal: ["We'll get our gold. And everybody behind us will want theirs even more.", "One customer more won't make any difference to her.", "You weren't just one customer more. If the crown wants its money back, everybody thinks that the bank is finished."] } },
  ],
});
decision({
  id: 'storm_sold', kind: 'chain', title: 'You owe money to a robber', scene: 'kitchen', speaker: 'fens', speakerName: 'Cutter Maud, the robber queen',
  when: S => calm(S, 'fens') && owed(S) > 0,
  text: `When a storm sank Lady Ysolde's ships, you refused to help her. To save her bank, she sold part of your debt. It went cheap, in a box with some rope.\nCutter Maud, queen of the marsh robbers, wanted the rope. Now she is in your kitchen with the paper. "It says you owe me money, love," she says. "I've never been owed before. What do I do? Do I come round with a knife?"`,
  options: [
    { id: 'spoons', label: 'Buy it back with silver spoons', hint: "You offer her half of it, in silver. They are Cook's best spoons.",
      effects: [{ debt: -80, sure: true }, { gold: -40, scale: true }],
      outcome: `Cook counts out the silver spoons one by one, as if each were a tooth. Maud hands over the paper. Then, to be fair, she gives you two spoons of her own. Cook turns them over. They are yours. They have been missing since last year.`,
      council: { chancellor: ["She'll take it. She has never trusted paper.", "She'll want the full sum. Nobody sells a debt for half.", "Maud had got it in a box with some rope. Silver was more than she had hoped for."] } },
    { id: 'explain', label: 'Explain to her how debt works', hint: 'Tell a thief the truth about banks. Lady Ysolde won\'t like it.',
      effects: [{ debt: -40 }, { rel: 8, house: 'fens' }, { rel: -8, house: 'merrow',
      why: "Maud tells everybody in the harbours how a bank works." }],
      outcome: `You explain it, and Maud goes white. "So it grows by itself," she says, "even when nobody works? And they let that woman walk around free?" She tears the paper in two and pushes one half over. "I'll only take half, love," she says. "I'm a thief, not a bank."`,
      council: { whisperer: ["She'll be horrified, and she'll take our side. Lady Ysolde will hear about it.", "She'll see how much it's worth, and ask for twice as much.", "Maud robs a man once. A debt that grows for ever made her feel sick."] } },
    { id: 'round', label: 'Let her come and collect', hint: 'She eats with you once a month, and takes something home.',
      effects: [{ debt: -60 }, { rel: 10, house: 'fens' }, { grain: -8, scale: true }, { lords: -4, why: "Lord Denholm wants his boots back." }],
      outcome: `Maud comes on the first of every month, eats her dinner, and goes home with something under her coat. She always shows you what it is, because she wants to do it properly. Last month it was Lord Denholm's boots. He had been wearing them.`,
      council: { marshal: ["She'll come every month, and she'll take something home every time.", "She'll behave. Nobody robs a house where she is a guest.", "Maud thought that taking something home was how you collect a debt."] } },
  ],
});
decision({
  id: 'merrow_ledger', kind: 'house', act: [2], title: "How long the bank gave you", scene: 'council', speaker: 'merrow',
  when: S => S.t >= 14 && status(S, 'merrow') && status(S, 'merrow') !== 'war' && rel(S, 'merrow') >= 5,
  text: S => `Lady Ysolde of Merrow owns the bank to which half the land owes money.${paid(S) ? " You know that she paid for your father's murder." : ""} She has opened her great book at the page with your name.\nOn the day you were crowned, she wrote down how long you would last: "Eighteen months." Beside it is the price of your funeral flowers. That was more than three years ago. "I am hardly ever wrong," she says. "What did I miss?"`,
  options: [
    { id: 'tell', label: "Tell her who helped you", hint: "She pays for an honest answer. She'll also know who your friends are.", agenda: 'merrow',
      effects: [{ rel: 12, house: 'merrow' }, { debt: -40, sure: true }, { lords: -5,
      why: "They would have liked to be in that story." }],
      outcome: `You tell her about the people who sat up with you in the first winter, and the ones who brought wood without being asked. She writes it all down. "What do you pay them?" she asks. Nothing, you say. The pen stops. "Then I can't buy them," says Lady Ysolde.`,
      council: { chancellor: ["She'll reward us for it. Your lords will ask why they aren't in the story.", "It will only be a talk between two clever people. Your lords won't mind at all.", "Your lords weren't in the story, and Lady Ysolde told them so."] } },
    { id: 'pen', label: "Cross out what she wrote", hint: "It's her own book. Nobody but her has ever written in it.",
      effects: [{ lords: 5,
      why: "Every one of them has a page in that book too." }, { honor: 3 }, { rel: -4, house: 'merrow',
      why: "It was her book, and your pen." }],
      advocate: 'whisperer', outcome: `You take the pen, cross out "Eighteen months" and write "Not yet." Lady Ysolde dries the ink for you with sand. She would have liked a number better, she says. When you leave, she is still looking at the price of the flowers.`,
      council: { whisperer: ["She won't like it. Your lords will tell the story for years.", "She'll laugh. She can take a joke about money.", "Nobody had ever written in her book before. To her it was like spitting in a church."] } },
    { id: 'other', label: S => (home(S) ? "Ask to see Liora's page" : "Ask to see the Baron's page"), hint: S => (home(S) ? "Your sister has one as well. Lady Ysolde charges for a look." : "Your neighbour has one as well. Lady Ysolde charges for a look."),
      effects: [{ rel: 5, house: 'merrow',
      why: "Hardly anybody asks Lady Ysolde a question about her work." }, { dread: 2,
      why: "People hear that you have read the bank's book, and wonder what it says about them." }, { gold: -10, scale: true }],
      outcome: `It says what it would cost to buy your sister. The price has been crossed out and raised five times, and the last time the pen went through the paper. "What does she want?" asks Lady Ysolde. "I sent a man to ask. Roofs for the poor, he says."`,
      council: { whisperer: ["You'll learn something. And everybody will wonder what you have read about them.", "She'll show you a false page. Nobody opens such a book for a guest.", "Lady Ysolde never lies in her book. It would cost her money."] } },
  ], speakerName: "Lady Ysolde, who owns the bank",
});

// ---------------------------------------------------------------------------------------- Dravane: what he ate
decision({
  id: 'nightjar_sheep', kind: 'house', act: [1, 2], title: "The dragon ate your sheep", scene: 'drake', speaker: 'dravane',
  when: S => between(S, 8, 27) && calm(S, 'dravane') && owns(S, 'harrowdale') && !flag(S, 'dragon_used') && !flag(S, 'dragon_burned'), setup: () => ({ p: 'harrowdale' }),
  text: `Queen Seraphine of Dravane has the last dragon. This week he flew over Harrowdale, your farming valley, and ate some sheep. Your shepherds say thirty-one. She has sent you a bag of gold and paid for every one of them.\nBut there is a note with it: "On Tuesday he was sick in my courtyard. I had somebody count what came out. I make it twelve." Your shepherds have lied to her, and she knows it.`,
  options: [
    { id: 'all', label: "Give the shepherds all of it", hint: "They get away with the lie. You get your tax on it.",
      effects: [{ gold: 12, scale: true, sure: true }, { commons: 6,
      why: "Twelve sheep eaten, and thirty-one paid for. They drink to you in every hut." }, { rel: -5, house: 'dravane' }],
      outcome: `The shepherds are so happy that on Thursday they report twenty more dead sheep. The Queen answers at once. On Thursday the dragon was at home with a cold, she writes. She was reading to him.`,
      council: { whisperer: ["The shepherds will love you, and try it again at once.", "They've been lucky. They'll keep their heads down now.", "It was the easiest money of their lives. Two days later they reported twenty more."] } },
    { id: 'back', label: "Send back what they lied about", hint: "It's honest. But the shepherds have already spent the money.",
      effects: [{ honor: 5 }, { rel: 9, house: 'dravane',
      why: "Nobody had ever sent the Queen her own money back." }, { commons: -5 }],
      advocate: 'whisperer', outcome: `You collect the money for nineteen sheep. The shepherds swear on their mothers that the dragon ate them all. They are still swearing on Sunday, in the chapel, when something bleats above their heads. Nineteen sheep are standing in the loft.`,
      council: { whisperer: ["The Queen will like it. Your shepherds will swear that they told the truth.", "The shepherds will be ashamed, and bring you the money themselves.", "They had hidden the nineteen sheep in the loft of the chapel, and swore right under them."] } },
    { id: 'field', label: "Give the dragon his own field", hint: "Old sheep, and a wall around it. He'd leave the farms alone.", agenda: 'dravane',
      effects: [{ rel: 14, house: 'dravane',
      why: "It's the first present that anybody has ever given her dragon." }, { grain: -8, scale: true }, { commons: -3,
      why: "They have to walk past a dragon on the way to market." }],
      outcome: `The dragon comes every Monday. He doesn't eat a single sheep. He lies down in the middle of the field, and they climb onto his back, out of the wet grass. Two of the Queen's soldiers come along to look after him. They ask many questions about your roads.`,
      council: { marshal: ["He'll come every week, and her soldiers with him. They'll see all our roads.", "He'll eat there and nowhere else, and nobody in Harrowdale will have to be afraid any more.", "The dragon didn't come alone. The men who look after him can count bridges."] } },
  ], speakerName: "A letter from Queen Seraphine",
});
decision({
  id: 'dravane_story', kind: 'house', act: [2], title: "There was no battle", scene: 'window', speaker: 'dravane', long: true,
  when: S => S.t >= 13 && calm(S, 'dravane') && rel(S, 'dravane') > -45 && owns(S, 'harrowdale'),
  text: `Every child in your land knows how your family won its freedom. A hundred years ago they beat the Emperor in the battle of Candle Ford, and he ran. Every summer the village plays it again, with a straw crown and wooden swords.\nQueen Seraphine of Dravane comes from the Emperor's family, and she has found the treaty. There was no battle. Your family begged three times to stay in the empire, and the Emperor threw them out because they cost too much. "I'm so sorry," she says. "I thought you knew."`,
  options: [
    { id: 'read', label: "Tell your people the truth", hint: 'You read it out at the play, in front of everybody.',
      effects: [{ honor: 7 }, { lords: -6,
      why: "Half of them have a painting of that battle over the fireplace." }, { commons: -3, why: "They liked the old story better." }],
      advocate: 'whisperer', outcome: `You read them the treaty on the field at Candle Ford. They listen politely, and then they fight the battle, as they do every year. But this time the old man who plays the Emperor won't run away. "Why should I?" he says. "I threw you out."`,
      council: { whisperer: ["They'll listen, and they won't thank you. It's the only great story they have.", "They'll be proud of a {ruler} who tells the truth, and forget about the battle.", "Nobody wants to hear that his family fought in a battle that never happened."] } },
    { id: 'box', label: "Keep it secret", hint: "Your people keep their story. The Queen keeps a copy.",
      effects: [{ lords: 5,
      why: "You told them. They asked you to lock the box twice." }, { honor: -4,
      why: "You know now that it's a lie, and you go to the play anyway." }, { rel: 3, house: 'dravane', why: "She likes to share a secret with you." }],
      outcome: `The treaty goes back into its box. "As you like," says the Queen. On the morning of the next play a wreath arrives for the man who plays the Emperor. On the card, in her own hand, it says: "He never ran." Everybody asks you what that means.`,
      council: { marshal: ["She won't tell anybody. But she won't let you forget it.", "She'll have it read out in every market within a month.", "The Queen likes a secret that only you and she know. It's worth more to her."] } },
    { id: 'ask', label: "Ask if she would have you back", hint: 'As a joke between two rulers. Your lords will be listening.', agenda: 'dravane',
      effects: [{ rel: 12, house: 'dravane' }, { pact: 'dravane' }, { lords: -8, why: "They aren't sure that it was a joke." }],
      outcome: `The Queen laughs out loud, and it surprises her more than you. Then she turns the treaty over and does the sum again, with what oats cost today. "No," she says. "You're still too expensive. But I'll promise not to attack you."`,
      council: { marshal: ["She'll like you for it. Your lords will wonder how much of it was a joke.", "She'll like you for it, and the whole court will have a good laugh.", "The court didn't laugh. Lord Garrick had to sit down."] } },
  ], speakerName: "Queen Seraphine, with a treaty",
});

// ---------------------------------------------------------------------------------------- Hollin: sixty oaks
decision({
  id: 'hollin_stumps', kind: 'house', act: [1, 2], title: "The trees were their family", scene: 'forest', speaker: 'petitioner', speakerName: "A messenger from the forest people",
  when: S => between(S, 4, 25) && calm(S, 'hollin'),
  text: `Lord Orme, one of your lords, has cut down sixty old oaks for the roof of his new hall. They stood at the edge of the forest people's land, and to the forest people their trees are family. Now they have sent you one of the stumps, on a cart with ten oxen.\n"This was our grandmother," says the messenger. He shows you the rings. Here your grandfather was born, there your first king was crowned. He is waiting.`,
  options: [
    { id: 'roof', label: "Take Lord Orme's roof down", hint: "The oaks go home. He has already invited his guests.",
      effects: [{ rel: 16, house: 'hollin' }, { honor: 3 }, { lords: -9,
      why: "If you can take his roof, you can take theirs." }],
      outcome: `The beams go back on sixty carts. The forest people don't use them for anything. They lay each one down beside its own stump, the right way round. Lord Orme opens his new hall under the stars, and tells his guests that he had planned it that way.`,
      council: { whisperer: ["The forest people will never forget it. Neither will any lord who owns a roof.", "Lord Orme will take up arms before he gives up that roof.", "Lord Orme is vain, but he isn't brave. He would rather look clever than angry."] } },
    { id: 'orme', label: "Send Lord Orme to explain", hint: "He has to face them himself. He takes two servants and a chair.",
      effects: [{ rel: 9, house: 'hollin',
      why: "No lord had ever come to them to explain anything." }, { lords: -5,
      why: "You handed one of them over like a parcel." }], hidden: [{ later: 'orme_green', in: 4 }],
      advocate: 'whisperer', outcome: `Lord Orme sets off behind the cart with two servants and a chair. It can all be settled between gentlemen, he says. He talks for six miles. The messenger walks beside him and doesn't answer. After that Lord Orme stops talking too.`,
      council: { whisperer: ["They won't hurt him. But he won't come back the same man.", "They'll shout at him for a week and send him home.", "Nobody in the forest shouted at him. They gave him a tree to look after.", 'orme_green'] } },
    { id: 'table', label: "Keep the wood, and the stump too", hint: "Good oak for your builders. To them, it's their family.",
      effects: [{ mat: 22, scale: true, sure: true }, { lords: 5,
      why: "Lord Orme keeps his roof, and nobody has to say sorry." }, { rel: -16, house: 'hollin',
      why: "You hold your meetings on their grandmother." }],
      advocate: 'marshal', outcome: `Your carpenters make a table for the council out of the stump. You can still read the rings, and your lords like to look for their grandfathers on it. But every morning there is a wet ring in the wood, where nobody has put a cup. It's sap.`,
      council: { marshal: ["We'll have good oak. The forest people will hate us for as long as that table stands.", "They'll be angry for a summer. Then they'll want to trade again.", "The forest people don't count in summers. They count in oaks."] } },
  ],
});
decision({
  id: 'orme_green', kind: 'chain', title: "Lady Orme wants her husband back", scene: 'hall', speaker: 'petitioner', speakerName: "Lady Orme, Lord Orme's wife",
  when: S => calm(S, 'hollin'), cause: 'You sent Lord Orme to Hollin, to explain about the oaks.',
  text: `Last year you sent Lord Orme to the forest people, to explain why he had cut down their oaks. He never came home. Now he has a beard, and guards their border at night with a stick. And he is taking you to court, because your gardener cut down one hazel bush.\nThe stump has come in a wheelbarrow, with his letter. Behind it stands Lady Orme, in her good dress. "Is there anything left of my husband?" she asks.`,
  options: [
    { id: 'fine', label: "Pay the fine for the bush", hint: "One penny, and two new bushes. You don't order him home.",
      effects: [{ rel: 8, house: 'hollin',
      why: "You paid for one bush as if it were an oak." }, { lords: -4,
      why: "They watched a man with leaves in his beard scold you, and you said thank you." }],
      outcome: `Lord Orme comes to see the bushes planted, and explains to you for an hour how it's done. He only notices his wife when she speaks. After he has gone, there is a chair at the gate. He has made it for her himself. One leg is too short.`,
      council: { whisperer: ["He'll be pleased with you. He won't go home with her.", "He only wants to be asked nicely. He'll be home for supper.", "Lord Orme has walked that border every night for a year. He had never been so happy."] } },
    { id: 'home', label: "Order Lord Orme home", hint: "His wife gets him back. The forest people lose a friend.",
      effects: [{ lords: 6, why: "They have got one of their own back." }, { rel: -7, house: 'hollin',
      why: "He was the best border guard they ever had." }],
      outcome: `He comes home. At dinner he stares up at the sixty oaks in his roof and lets his fish go cold. Then he climbs onto a chair and says sorry to each of them, one by one. "Would the forest people take him back?" asks Lady Orme.`,
      council: { chancellor: ["He'll obey. But he'll sit in his own hall like a man in prison.", "One week in his own bed, and he'll be the old Lord Orme again.", "His roof is made of those sixty oaks. He had to look at them at every meal."] } },
    { id: 'wife', label: "Send her to fetch him", hint: "She has brought him a clean shirt. She may not come back.",
      effects: [{ rel: 5, house: 'hollin',
      why: "They like Lady Orme even better than her husband." }, { lords: -2, why: "Now two of them live in the trees." }, { mat: -8,
      why: "The fine for a yew is higher than the one for a hazel." }],
      outcome: `She is gone for a week, and then for a month. Then another wheelbarrow arrives. In it is the stump of the old yew behind your chapel, which you had cut down for new benches. This time the letter is signed by both of them.`,
      council: { whisperer: ["She has missed him too much. She'll stay there with him.", "She'll bring him home by the ear. I know that kind of woman.", "Lady Orme found out that her husband listens to her now."] } },
  ],
});
decision({
  id: 'hollin_answer', kind: 'house', act: [1, 2], title: "The Thane answers your question", scene: 'hall', speaker: 'hollin',
  when: S => between(S, 5, 23) && S.t % 4 >= 2 && calm(S, 'hollin') && ['ally', 'vassal'].indexOf(status(S, 'hollin')) < 0 && rel(S, 'hollin') >= 5 && !(S.oaths || []).some(o => o.id === 'stag_oath'),
  text: S => `In spring you asked Thane Rowan of Hollin, lord of the forest people, how he was. You were only being polite. Now it's ` + (winter(S) ? `midwinter, and he is standing in your hall with snow on his shoulders.` : `October, and he is standing in your hall with leaves on his shoulders.`) + ` He has walked for four days to answer you.\n"Not well," he says. His brother died in the summer, and he had nobody to tell. Now he asks you what it would take for the two of you to be family.`,
  options: [
    { id: 'kin', label: "Swear his oath", hint: S => (revealed(S) ? "A year without the magic fire. You know why, now." : "A year without using the magic fire. He won't say why."),
      effects: [{ oath: 'stag_oath' }, { keepers: -5,
      why: "A year without miracles is a year without work for your priests." }],
      outcome: `You swear it. "Four seasons without your fire," says the Thane. "People find the winter long." He doesn't smile. But he eats everything on the table, asks who cooked it, and goes down to the kitchen to tell Cook himself.` },
    { id: 'listen', label: "Sit down and listen to him", hint: 'He talks slowly. One of your lords is waiting outside.',
      effects: [{ rel: 12, house: 'hollin', why: "You were the first who let him finish." }, { lords: -4,
      why: "Lord Garrick waited until midnight, and went home without having seen you." }],
      outcome: `By the second candle he is telling you about a tune that his brother used to whistle. He can't whistle himself. He tries. You think you know the one, and you whistle it back to him, nearly right. He shuts his eyes and nods until you have finished.` },
    { id: 'tell', label: "Tell him how you are", hint: "The honest answer. Nobody has asked you since you were crowned.",
      effects: [{ rel: 7, house: 'hollin', why: "Nobody had ever answered him honestly." }, { honor: 3, why: "You told him the truth, all of it." }, { dread: -3,
      why: "The servants heard you through the door. They aren't afraid of you any more." }],
      outcome: `You only meant to say one sentence, and you talk for an hour. He listens to all of it. "I'll think about that," says the Thane. Then he puts on his cloak and walks home for four days to do it. You can expect his answer in spring.` },
  ], speakerName: "Thane Rowan, of the forest people",
});

// ---------------------------------------------------------------------------------------- Sarn: a present for the hall
decision({
  id: 'sarn_brazier', kind: 'house', act: [1, 2], title: "A present from the holy man", scene: 'hearth', speaker: 'petitioner', speakerName: "Brother Osmund, a priest of Sarn",
  when: S => between(S, 3, 15) && !revealed(S) && calm(S, 'sarn'),
  text: `The Luminary of Sarn, the holy man who heals with fire, has sent you a present. It is a bronze fire bowl as big as a hay cart, and it has come two hundred miles without going out. Three priests have come with it.\nThey have been here for an hour. One of them, Brother Osmund, has asked if Cook's niece has had her baby. You didn't know that there was a baby. "You won't even notice us," he says.`,
  options: [
    { id: 'both', label: "Keep the fire and the priests", hint: "A warm hall, and three friendly strangers in your house.", agenda: 'sarn',
      effects: [{ keepers: 7,
      why: "Three more priests, and a holy fire in the middle of your hall." }, { ember: 1 }, { rel: 9, house: 'sarn', why: "You took everything that he sent." }], hidden: [{ ash: 6 }, { later: 'brazier_letters', in: 3 }],
      outcome: `In your hall people have always kept their coats on, even in June. Now they sit around the fire with their sleeves rolled up, and they begin to talk. Sister Ruth, one of the three priests, hardly says a word. She brings them hot milk, and she remembers everything.`,
      council: { whisperer: ["The hall will be full every night. In a month those three will know everybody's troubles.", "They'll sit by the fire, say their prayers and keep to themselves.", "They learned the name and the troubles of everybody in the castle, and wrote all of it home.", 'brazier_letters'] } },
    { id: 'only', label: "Keep the fire, not the priests", hint: "You have people who can look after a fire.",
      effects: [{ commons: 5,
      why: "Anybody who is cold may come in and sit down." }, { keepers: 2,
      why: "It's still a holy fire, and now they look after it." }, { rel: -4, house: 'sarn',
      why: "His priests came home after one afternoon." }], hidden: [{ ash: 4 }],
      advocate: 'warden', outcome: `Before he goes, Brother Osmund writes down how to look after the fire. It comes to thirty pages. The last page is a list of birthdays, from Cook down to the boy who cleans the boots. He has been in your castle for an hour and a half.`,
      council: { warden: ["Everybody will come in and get warm. The Luminary won't like it that his priests came home.", "He'll be glad that we like the fire. He won't think twice about three priests.", "He had sent the fire so that his priests could sit beside it."] } },
    { id: 'back', label: "Send all of it home", hint: "Your hall stays cold. Nobody from Sarn sits in it.",
      effects: [{ lords: 4,
      why: "They don't want the Luminary's people at your table." }, { keepers: -4,
      why: "Your priests would never send a holy fire away." }, { rel: -9, house: 'sarn', why: "You sent back a holy fire." }],
      advocate: 'whisperer', outcome: `Sister Ruth, one of the three priests, goes along the servants' table, shakes every hand and has a word with each of them. When the cart rolls out of the gate, twenty people stand in the yard and cry. One of them is the captain of your guard.`,
      council: { whisperer: ["Your lords will be relieved. The servants will be sorry to see them go.", "Nobody here will miss them. They've only been in the house for an afternoon.", "One afternoon was enough. Sister Ruth had talked with every one of them."] } },
  ],
});
decision({
  id: 'brazier_letters', kind: 'chain', title: "A letter for every servant", scene: 'kitchen', speaker: 'whisperer',
  when: S => calm(S, 'sarn'),
  text: `Some months ago the Luminary, the holy man of Sarn, sent you a fire for your hall, and three priests to look after it. Now he has written to your servants, all thirty-seven of them, each by name. He asks about the porter's cough. He has paid for the kitchen boy's brother to learn a trade.\nHe doesn't ask for anything. "That's what worries me," says {whisperer}, your spy. Cook won't say what is in her letter.`,
  options: [
    { id: 'home', label: "Send the three priests home", hint: "No more letters. But your servants are very fond of them.",
      effects: [{ rel: -9, house: 'sarn',
      why: "You sent his three priests home, and he knows why." }, { commons: -5,
      why: "Every servant has a family in the town, and has told them." }, { lords: 3,
      why: "They didn't like to be listened to at your table." }],
      advocate: 'warden', outcome: `They leave before sunrise, so as not to make any trouble. Nobody in the castle says a word to you about it. But for a whole month your dinner arrives cold, on a hot plate.`,
      council: { warden: ["They'll go quietly. And the whole house will be angry with you.", "The servants will have forgotten them in a week.", "Nobody but those three had ever asked the servants how they were."] } },
    { id: 'rollo', label: "Invent a servant called Rollo", hint: "A trap. If the Luminary hears of him, you know who told him.",
      effects: [{ gold: -8,
      why: "Somebody has to be paid for being Rollo." }, { lords: 4,
      why: "They tell the story of Rollo at every dinner." }, { honor: -2,
      why: "So many prayers, and there is no Rollo." }],
      outcome: `You tell one of the priests about Rollo, your footman, and his bad back. Within a month every shrine in the south is praying for it. Then a man arrives with an ointment. He has walked two hundred miles to see Rollo. So now you have to hire one.`,
      council: { whisperer: ["They'll believe in him. Then we'll know how fast a word travels to Sarn.", "They know all thirty-seven by now. They won't believe in one more.", "They thought that they had forgotten somebody, and they were ashamed of it."] } },
    { id: 'let', label: "Let them write back", hint: "They are only letters. You won't know what is in them.", agenda: 'sarn',
      effects: [{ commons: 5,
      why: "You trust your own servants, and they know it." }, { keepers: 4,
      why: "Your priests read the Luminary's letters aloud to those who can't read." }, { rel: 5, house: 'sarn', why: "He likes to know how you are." }, { lords: -3,
      why: "They know what their own servants could tell." }],
      outcome: `Thirty-seven answers go south with the next cart. Cook's is the fattest. You meet her on the back stairs, and she goes red. She only told him that you aren't eating enough, she says.`,
      council: { whisperer: ["They'll tell him everything, and they'll mean well. He'll know how you sleep.", "They'll write about the weather and their bad knees. Nothing that could hurt you.", "They were worried about you. And he was the only one who had ever asked."] } },
  ],
});

// ---------------------------------------------------------------------------------------- Sarn: two thousand on foot
decision({
  id: 'sarn_pilgrims', kind: 'house', act: [1, 2], title: "Two thousand hungry pilgrims", scene: 'dawn', speaker: 'petitioner', speakerName: "Rosamund Oake, a pilgrim",
  when: S => between(S, 4, 16) && !revealed(S) && calm(S, 'sarn') && owns(S, 'harrowdale'), setup: () => ({ p: 'harrowdale' }),
  text: `Two thousand people are walking through Harrowdale, your farming valley. They are blind or lame or sick, or they are carrying somebody who is. They want to be healed by the Luminary, the holy man of Sarn. They sing while they walk.\nThey took food for one week. That was three weeks ago. "We won't be any trouble," says Rosamund Oake, who walks at the front with a goat. Behind her they have come to the verse about bread.`,
  options: [
    { id: 'feed', label: "Feed all of them", hint: "Two thousand meals, out of your own barns.",
      effects: [{ grain: -26, scale: true }, { keepers: 7,
      why: "You fed two thousand people on a holy journey." }, { rel: 8, house: 'sarn',
      why: "They tell the Luminary who gave them bread." }, { commons: 3 }], hidden: [{ later: 'pilgrim_eyes', in: 2 }],
      advocate: 'warden', outcome: `They sing while they wait, and while they eat, and then there is a song about having eaten. In the morning they are gone, and sixty of your own people have gone with them. The baker has left a note: the oven is still hot.`,
      council: { warden: ["They'll bless you for it. Some of our own people will want to go with them.", "They'll eat, bless you and move on. By tomorrow you won't know that they were here.", "The baker has a sick daughter. He wasn't the only one who had been listening to the songs."] } },
    { id: 'work', label: "One day's work for a meal", hint: "You need a ditch. Half of these people can hardly stand.",
      effects: [{ grain: -10, scale: true }, { mat: 16, scale: true,
      why: "They dug up good clay and stone by the cartload." }, { keepers: -4,
      why: "Sick people on a holy journey shouldn't have to dig for bread." }], hidden: [{ later: 'pilgrim_eyes', in: 2 }],
      advocate: 'chancellor', outcome: `Half of them can't bend, and many can't see. But the ditch is finished by evening. The blind ones laid out the line with a string, and you have never seen a straighter ditch. It runs right through the middle of Lord Garrick's orchard.`,
      council: { chancellor: ["They'll do it, for a hot meal. Your priests won't like to see it.", "They're too sick to work. We'll feed them, and we won't even have half a ditch.", "The blind ones held the string, and everybody else dug along it."] } },
    { id: 'past', label: "Send them on without food", hint: "You keep your grain. It's two days to the next town.",
      effects: [{ dread: 3,
      why: "You looked at two thousand hungry people and shook your head." }, { lords: 3, why: "It was their grain too." }, { keepers: -6,
      why: "They were on their way to a holy place." }, { commons: -3,
      why: "Every farm in the valley heard them go by." }],
      outcome: `They thank you all the same. The goat is lame, so Rosamund Oake leaves it with your sergeant at the gate, and asks him to be kind to it. For a week, whenever the wind turns, he can still hear them singing. So can the goat.`,
      council: { chancellor: ["We'll keep our grain. People will know whom we sent away hungry.", "They'll find something on the road. Nobody will hold it against us.", "You can't send that many people away in secret, least of all when they sing."] } },
  ],
});
decision({
  id: 'pilgrim_eyes', kind: 'chain', title: "The man who can see again", scene: 'village', speaker: 'petitioner', speakerName: "Roz, Odo's wife",
  cause: "Two thousand pilgrims came through, on their way to be healed in Sarn.",
  text: `Half a year ago two thousand pilgrims passed through your valley, on their way to the holy man of Sarn. One of them was Odo, who makes straw roofs. He had been blind for thirty years. Now he is home, and he can see.\nHe stared at a pig for an hour, and at a waterfall for two days. "But he won't look at me," says his wife, Roz. "Not once." She asks you if the healing can be undone.`,
  options: [
    { id: 'ask', label: "Ask Odo why he won't look", hint: "He is out in the yard, looking at a duck.",
      effects: [{ commons: 4,
      why: "The {ruler} came out into the yard to help two old people." }, { lords: -3,
      why: "They waited all morning, because of a man and a duck." }],
      outcome: `He is afraid to, says Odo. For thirty years he was married to a voice, and he made up a face to go with it. "What if I look surprised?" he says. "She'd see it." Roz has been standing behind you the whole time. She has heard every word.`,
      council: { warden: ["He isn't cruel. He's afraid of something, and he'll tell you if you ask him.", "He has looked at her, and he doesn't like what he saw. That's what he'll say.", "He hadn't looked at her yet. He was afraid of what his own face might do."] } },
    { id: 'scarf', label: "Tell him to wear a blindfold", hint: "For one hour, every evening after supper.",
      effects: [{ commons: 3 }, { rel: -4, house: 'sarn',
      why: "The Luminary heard that his miracle goes around with a scarf over its eyes." }],
      outcome: `They both think that it's a stupid idea, but they do it. From then on the neighbours can hear the two of them every night until late, arguing and laughing, as they always used to. On Sundays she wears one too.`,
      council: { warden: ["In the dark they'll find each other again. The Luminary won't like to hear of it.", "He'll never do it. He waited thirty years to get out of the dark.", "Odo had missed his wife too. The dark was where he knew her."] } },
    { id: 'no', label: "Tell her it can't be undone", hint: "It was a miracle. Others would give anything for it.",
      effects: [{ keepers: 4, why: "You don't send a miracle back." }, { rel: 3, house: 'sarn',
      why: "The Luminary likes it when his miracles last." }, { commons: -2,
      why: "The women in her street had hoped for a better answer." }],
      outcome: `Roz knows that. She only wanted to tell somebody. Then Odo comes in to fetch her. He is staring up at your painted ceiling, and walks straight into the door. She takes him by the sleeve, as she has for thirty years, and leads him home.`,
      council: { whisperer: ["She knows that already. She only needed to say it to somebody.", "She'll make a scene. She hasn't come all this way to hear a no.", "Roz has led a blind man through the world for thirty years. She doesn't make scenes."] } },
  ],
});

// ---------------------------------------------------------------------------------------- Sarn: all of them, in a day
decision({
  id: 'sarn_healing', kind: 'house', act: [1, 2], title: "All the sick, healed in one day", scene: 'shrine', speaker: 'sarn', weight: 2,
  when: S => between(S, 7, 15) && !revealed(S) && calm(S, 'sarn') && rel(S, 'sarn') > -25,
  text: `The Luminary of Sarn, the holy man who heals with fire, has come to you with an offer. In one day he will heal every sick person in your realm: the blind, the lame, the dying, all of them. He doesn't want any money.\nHe wants you to kneel. Once, at sunrise, beside your magic fire, in front of everybody. Your lords say that whoever kneels to Sarn never really gets up again. The Luminary has brought you a cushion.`,
  options: [
    { id: 'kneel', label: "Kneel, and have them all healed", hint: "Thousands get up from their beds. Everybody sees you on your knees.", agenda: 'sarn',
      effects: [{ commons: 13,
      why: "There isn't a family in the land without somebody who got up that morning." }, { keepers: 9, why: "The {ruler} knelt beside their fire." }, { rel: 14, house: 'sarn',
      why: "You knelt to him, and everybody saw it." }, { lords: -8,
      why: "They saw their {ruler} on a cushion, in front of a priest." }], hidden: [{ ash: 20 }, { flag: 'all_healed' }, { later: 'one_farm', in: 3 }],
      outcome: `You kneel, and the bells begin to ring. A deaf man shouts that it's too loud. The whole hospital is out in the road, dancing in its nightshirts. Inside, the doctor goes from bed to bed and laughs, because there is nobody left in them.`,
      council: { whisperer: ["People will love you for it. Your lords will never forget who was standing, and who wasn't.", "It's one morning on one cushion. By next month nobody will remember that you knelt.", "Every lord in the land had seen it. In Sarn they have already painted it on a wall."] } },
    { id: 'children', label: "Only the children, in private", hint: "The old and the dying get nothing. Only he sees you kneel.",
      effects: [{ commons: 7 }, { keepers: 4,
      why: "They know that you knelt, even if nobody saw it." }, { rel: 5, house: 'sarn',
      why: "You knelt to him. He knows it, and so do you." }, { lords: -3,
      why: "Nobody saw you kneel, but they have all heard of it." }], hidden: [{ ash: 8 }, { later: 'one_farm', in: 3 }],
      advocate: 'warden', outcome: `It takes a quarter of an hour. You had never known how many children there were who couldn't run. Their noise fills the streets until it gets dark. In the hospital the old people ask for the window to be opened, so that they can hear it.`,
      council: { warden: ["The mothers will never forget it. The old ones will have to lie there and listen.", "He won't do it. He wants to be seen, or he does nothing.", "He had never asked for a crowd. He had asked for your knees."] } },
    { id: 'no', label: "Refuse to kneel", hint: "The sick stay sick, and they will hear why.",
      effects: [{ lords: 6, why: "Their {ruler} kneels to nobody." }, { commons: -8 }, { rel: -4, house: 'sarn', why: "He isn't used to hearing no." }],
      advocate: 'whisperer', outcome: `He isn't angry. On his way out he stops and heals a carter's broken hand, since he is here. In the evening a woman stands at your gate, with a boy on her arm who is much too big to be carried. She only wants to see your face.`,
      council: { whisperer: ["By tonight everybody will know that you could have had them healed.", "He'll leave quietly. Nobody has to find out what he offered.", "He healed a carter at your gate, and the carter told the whole town."] } },
  ], speakerName: "The Luminary, a holy man",
});
decision({
  id: 'one_farm', kind: 'chain', title: "The farm where nobody wakes up", scene: 'snow', speaker: 'petitioner', speakerName: "Rhoda Rook, who can walk again",
  when: S => calm(S, 'sarn'), cause: "The Luminary healed your people, because you knelt to him.",
  text: `You knelt to the Luminary of Sarn, and he healed your sick with his fire. One of them was Rhoda Rook, a girl of fourteen who had never walked. This week she walked twelve miles, to her friend Rolf's farm, just over the border.\nHis whole family sat at the table with red cheeks and hands like ice. It's the red sleep, and she couldn't wake them. "You got him to heal me," says Rhoda. "Could you ask him again?"`,
  options: [
    { id: 'ask', label: "Ask the Luminary to heal them", hint: S => (revealed(S) ? "You know now that somebody else will freeze for it." : "It would be the second favour. He has never said no."), agenda: 'sarn',
      effects: [{ rel: 6, house: 'sarn' }, { keepers: 4,
      why: "The holy fire has woken six people, and everybody has heard of it." }, { honor: -7, if: revealed, why: "You knew who would pay for it." }, { lords: -3,
      why: "It's the second time that you have had to ask him." }], hidden: [{ ash: 8 }],
      outcome: `He comes himself, on a farmer's cart. Rolf sits up and asks what there is for supper. Then he sees Rhoda in the door, on her own two legs, and pulls the blanket up to his chin. The Luminary wakes the other five too. He won't even take an egg.`,
      council: { whisperer: ["He'll come at once. And after that you'll owe him twice.", "He'll be glad to do it. Nobody will call one farm a favour.", "You couldn't pay him for it. So you go on owing him."] } },
    { id: 'cart', label: "Bring the family to your castle", hint: "Six people who can't be woken. Your own household would nurse them.",
      effects: [{ gold: -20, scale: true }, { commons: 4,
      why: "You sent a cart for six people who aren't even yours." }, { unrest: 5, p: 'seat',
      why: "The town is afraid of having the red sleep so close." }],
      outcome: S => (flag(S, 'liora_nursed') || revealed(S) ? `Cook puts all six beside the kitchen stove. Day and night somebody holds them and talks to them, and she bangs her pans${flag(S, 'liora_nursed') ? ", as she did for your sister" : ""}. On the twentieth day Rolf says that it's too loud. Rhoda runs around the table, again and again.`
      : `They get a cool, quiet room, as is usual with the red sleep. On the tenth night Rolf gets up with his eyes shut and walks out past Rhoda. She can keep up with him now. She walks beside him for miles, hand in hand, until the mist takes him.`),
      council: S => (flag(S, 'liora_nursed') || revealed(S) ? { warden: ["If somebody holds them and talks to them, day and night, they may come back.", "Nobody can wake them without fire. They'll only die here instead of there.", "Cook never let them be alone for a minute. It took twenty days, but it held the cold off."] }
      : { warden: ["We can give them a bed and some quiet. I've never seen that wake anybody.", "Rest and quiet will bring them back. It helps with every other sickness.", "The red sleep isn't like any other sickness. A quiet room has never woken anybody."] }) },
    { id: 'once', label: "Tell her no", hint: "You knelt to him once. You don't want to owe him more.",
      effects: [{ honor: -3,
      why: "You had asked for thousands, and you wouldn't ask for six." }, { commons: -4,
      why: "She told them at home what you had said." }, { lords: 4,
      why: "You don't go back to Sarn with your hat in your hand." }, { dread: 2, why: "People say that you didn't even blink." }],
      outcome: `Rhoda nods. She isn't stupid. Could the holy man take it back from her, then, she asks, and give it to Rolf? She has already sat down on the floor, with her legs stretched out in front of her, ready.`,
      council: { whisperer: ["Your lords will be relieved. She won't say a bad word, and that will be worse.", "She'll understand it. You can't kneel for every farm in the hills.", "She did understand it. She thought that it was a trade, and offered you her legs."] } },
  ],
});

// ---------------------------------------------------------------------------------------- Lanternford: a day short
decision({
  id: 'lantern_air', kind: 'house', act: [1, 2], title: "One day short of freedom", scene: 'hall', speaker: 'petitioner', speakerName: "Rufus Oat, a runaway farmhand",
  when: S => between(S, 2, 23) && calm(S, 'lanternford'),
  text: `Rufus Oat belonged to Lord Garrick, like everybody who works on his land. He ran away to Lanternford, the free city. By its law, whoever lives there for a year is a free man. On the very last day the wind blew his hat out through the gate, and he ran after it. Garrick's men were waiting outside.\nLord Garrick wants him back: one day is one day. The city says that Rufus is theirs. You must judge.`,
  options: [
    { id: 'back', label: "Give him back to Lord Garrick", hint: "He broke the rule by one day. He goes back to the fields.",
      effects: [{ lords: 7,
      why: "Every one of them owns people who have heard about Lanternford." }, { rel: -8, house: 'lanternford',
      why: "The city had already written him down as a citizen." }, { commons: -4,
      why: "One day, and one hat. Everybody thinks that it could have been him." }],
      advocate: 'chancellor', outcome: `Rufus walks home on a rope, behind a horse. He doesn't struggle. But he is saying something under his breath, and after a mile the rider leans down to listen. He is counting the days again. He has started at one.`,
      council: { chancellor: ["Your lords will be pleased. That man will run again, as soon as he can.", "He has had his adventure. Now he'll settle down.", "Rufus had lived as a free man for almost a year. Nobody forgets that."] } },
    { id: 'brick', label: "Let him stand on a city brick", hint: "The city has sent one from its wall. One day on it is enough.",
      effects: [{ rel: 10, house: 'lanternford',
      why: "You took the city's law seriously, and its brick as well." }, { commons: 4,
      why: "They sang all night for him, and he won." }, { lords: -8,
      why: "All of them have farmhands, and a brick is cheap." }], hidden: [{ later: 'air_master', in: 5 }],
      outcome: `Rufus stands on the brick in your hall, from one noon to the next. The whole kitchen takes turns to keep him awake with songs. When the clock strikes he is a free man, but his knees have locked. They have to carry him out standing up.`,
      council: { chancellor: ["He'll be free by tomorrow noon. Every lord with farmhands will be furious.", "Nobody can stand on a brick for a day and a night. Lord Garrick will get him back.", "The whole kitchen sang to him all night, so that he couldn't fall asleep."] } },
    { id: 'buy', label: "Buy him from Lord Garrick", hint: "He is free at once. Lord Garrick has six hundred more like him.",
      effects: [{ gold: -30, scale: true }, { commons: 4,
      why: "You paid for a farmhand as if he were a racehorse." }, { rel: 3, house: 'lanternford',
      why: "Rufus went straight back to the city, and told them who had paid." }], hidden: [{ later: 'air_master', in: 5 }],
      advocate: 'whisperer', outcome: `Lord Garrick takes the money, and complains that he has been robbed. On Monday fifty of his other farmhands are standing in the road outside your gate. They are holding up their hats, and waiting for the wind.`,
      council: { whisperer: ["He'll sell. And the other six hundred will hear what you paid.", "He'll never sell. For a lord that's a matter of pride.", "Lord Garrick needs money more badly than he lets anybody see."] } },
  ],
});
decision({
  id: 'air_master', kind: 'chain', outside: true, title: "The runaway wants his runaway", scene: 'council', speaker: 'petitioner', speakerName: "Rufus Oat, a free man",
  when: S => calm(S, 'lanternford'), cause: "Rufus Oat was one day short of being free, and you helped him.",
  text: `Last year you helped Rufus Oat to his freedom, although he was one day short of it, because of a hat. Now he makes rope in Lanternford, the free city. He is rich, and wears a fur collar.\nHis apprentice has run away from him and is hiding among your carters. The boy is twelve, and has two more years to serve. Rufus has brought the contract. "A rule is a rule," he says. He is wearing the same hat.`,
  options: [
    { id: 'give', label: "Give the boy back", hint: "The contract is valid. So was Lord Garrick's claim on Rufus.",
      effects: [{ rel: 7, house: 'lanternford', why: "Lanternford lives by its contracts." }, { lords: 4,
      why: "You have told a runaway to go back. They like to hear that." }, { commons: -6,
      why: "They had sung for Rufus once. Nobody sings for him now." }],
      outcome: `They go down the road, with a piece of Rufus's own rope between them. At the bend the wind gets up, and both grab their hats at the same moment. Rufus stops. He looks at the boy for a while. Then he pulls on the rope, and they walk on.`,
      council: { chancellor: ["The city will be content, and so will your lords. In the streets they'll call it a shame.", "He'll think of his own hat on the way home, and let the boy go.", "Rufus did think of it, at the bend. Then he thought of the two years' work that he would lose."] } },
    { id: 'brick', label: (S, c) => (c.k === 'brick' ? "Send for his old brick" : "Ask him about his hat"), hint: "Remind him what he was, one day before he was free.",
      effects: [{ honor: 4,
      why: "You reminded him, and didn't force him." }, { commons: 4,
      why: "They tell the story of the two hats in every workshop." }, { rel: -6, house: 'lanternford',
      why: "The other masters in the city want their contracts kept." }],
      outcome: `Rufus says that his case was different. He says it again on the stairs, and you can hear him say it in the yard. He is halfway home before he turns his cart around. Then he tears up the contract on your table, and asks for a receipt.`,
      council: { whisperer: ["He'll be angry with you. But he won't be able to forget it.", "He'll laugh. A man with a fur collar doesn't want to remember.", "He still wore the same hat. He had never been able to throw it away."] } },
    { id: 'pay', label: "Buy the boy's last two years", hint: "Rufus gets his money, and the boy is free.",
      effects: [{ gold: -22, scale: true }, { commons: 3, why: "A boy of twelve, and nobody owns him." }, { rel: 4, house: 'lanternford',
      why: "The contract was paid in full, as it should be in Lanternford." }],
      outcome: `The boy is called Rob. He asks you what he has to do now. He can do what he likes, you tell him. He thinks about that for a long time, because nobody has ever said it to him before. "Until when?" asks Rob.`,
      council: { chancellor: ["Rufus will take the money. He's a businessman now.", "He'll be ashamed to take it. He knows what it is to be bought and sold.", "Rufus put it straight into his boot. He hasn't refused money since the day he was free."] } },
  ],
});

// ---------------------------------------------------------------------------------------- Lanternford: the vote
const speech = S => S.honor >= 50;
const deeds = S => (S.dread >= 40 || S.honor < 35 ? 0 : S.honor >= 55 || (S.estates && S.estates.commons >= 60) ? 2 : 1);
const vote = (odds, on) => ({ do: 'roll', odds, win: 'vote_carried', lose: 'vote_lost', if: on, say: 'The vote', why: 'If it is carried, Lanternford is on your side from now on. If it is lost, they stay at home, and there is no harm done.' });
decision({
  id: 'lantern_vote', kind: 'house', act: [2], title: "A city votes on you", scene: 'market', speaker: 'lanternford',
  when: S => S.t >= 14 && loose(S, 'lanternford') && rel(S, 'lanternford') > -30,
  text: `Lanternford, the free city, votes on everything. Tonight it will vote on whether to fight on your side. But first, by law, you must sit on a chair in the fish market, and every citizen may ask you one question.\nThe line goes around the corner. At the front is a small girl, who has been here since before sunrise. She has written her question on her hand. "Would you die for us?" she reads. Two hundred people go quiet.`,
  options: [
    { id: 'speak', label: "Say yes", hint: "It's what every ruler says, and they know it.",
      effects: [vote(0.7, speech), vote(0.45, S => !speech(S)), { lords: -2,
      why: "You offered your life to a market full of fishmongers." }],
      advocate: 'marshal', outcome: `She nods, and makes room for a man who wants to know what a herring costs. By evening you have answered two hundred questions, and your voice is gone. The girl is sitting under your chair. She has been there since noon, to hear if your answer changes.`,
      council: { marshal: ["Every ruler has told them that. They'll believe it if you've kept your word so far.", "They'll cheer. Nobody votes against somebody who would die for them.", "They had heard that yes before. They only asked who had kept a promise."] } },
    { id: 'bench', label: "Say no", hint: "It's the honest answer. Two hundred people can hear it.",
      effects: [vote(0.75, S => deeds(S) === 2), vote(0.5, S => deeds(S) === 1), vote(0.25, S => deeds(S) === 0), { honor: 3,
      why: "You could have lied to her. Everybody would have." }],
      advocate: 'warden', outcome: `The girl says "Oh", and writes it down on her other hand. Your answer goes back along the line, from mouth to mouth, and around the corner. There is a long silence. Then, far away, a man laughs, and the laughter comes all the way back to you.`,
      council: { warden: ["If they think that you rule well, they'll forgive it. If they're afraid of you, they won't.", "That's the end of it. Nobody votes for a {ruler} who won't die for them.", "Every ruler before you had said yes. They had never heard an honest no."] } },
    { id: 'dine', label: "Buy pies for the whole line", hint: "It isn't forbidden. They looked it up.",
      effects: [vote(0.8), { gold: -45, scale: true }, { honor: -5,
      why: "You were asked a question, and answered with a pie." }],
      advocate: 'chancellor', outcome: `After that they only ask if there are any left with meat. The girl eats three. In the evening she is back at the front, pale green, with gravy up to her elbows. She is trying to read the question on her hand.`,
      council: { chancellor: ["It will probably work. People with a pie in their hand don't ask hard questions.", "They'll throw the pies at us. These are proud people.", "They had stood in line since sunrise, and nobody had had any breakfast."] } },
  ], speakerName: "A small girl, first in line",
});
decision({
  id: 'vote_carried', kind: 'chain', title: "The man who voted against you", scene: 'hall', speaker: 'petitioner', speakerName: "Roderick Oldacre, a citizen", cause: false,
  text: `Lanternford, the free city, has voted to fight on your side, by one single vote. Roderick Oldacre, who is eighty and sells string, had spoken against it for two hours. He told the city that you would get his two grandsons killed.\nNow he stands in your hall with both of them. They were the first to sign up. They have new helmets, with their names inside. "I lost the vote," says the old man. "So here they are."`,
  options: [
    { id: 'take', label: "Take his grandsons", hint: "The city promised you its men. These are two of them.",
      effects: [{ ally: 'lanternford' }, { rel: 6, house: 'lanternford', why: "You keep to what the city voted for." }, { commons: -4,
      why: "Everybody has seen how young those two are." }],
      advocate: 'marshal', outcome: `Roderick walks along the line beside them and tightens their straps. From then on he writes to you every month, with all the reasons why he was right. They are numbered. After a while you open his letter before any of the others.`,
      council: { marshal: ["The city will send us its men. And he will never stop telling us that he was right.", "He'll change his mind when he sees them march. Old men love a parade.", "He had watched a parade like that before, when his own son marched away in it."] } },
    { id: 'home', label: "Send his grandsons home", hint: 'The city has promised you its men. You would send two of them home.',
      effects: [{ pact: 'lanternford' }, { rel: 9, house: 'lanternford' }, { commons: 4,
      why: "Sixty families in the city tell everybody what you did." }],
      outcome: `By the end of the week sixty grandfathers have stood at your gate, and you have signed a paper for every one of them. Lanternford is still your friend, and has promised not to attack you. But hardly anybody is left there who would fight.`,
      council: { marshal: ["Every old man in that city will be at our gate. We'll have friends there, and no soldiers.", "It's only two boys. One kindness won't cost us an army.", "Every soldier in Lanternford has a grandfather, and they all drink in the same inn."] } },
    { id: 'hear', label: "Ask to hear his speech", hint: "All two hours of it. Your lords will have to listen too.",
      effects: [{ ally: 'lanternford' }, { honor: 3,
      why: "You listened to somebody who had voted against you." }, { lords: -7,
      why: "They had to sit still for two hours and hear how soldiers die." }],
      outcome: `There isn't one insult in it. He only tells you what happens in a war, in the right order. {marshal}, your marshal, had meant to hear the beginning, and stays to the end. Then the old man straightens his grandsons' collars, and gives them to you.`,
      council: { chancellor: ["It will be a good speech, and a hard one. Your lords won't enjoy it.", "He'll talk for two hours, and then he'll take the boys home again.", "He had lost the vote. In Lanternford that counts for more than being right."] } },
  ],
});
decision({
  id: 'vote_lost', kind: 'chain', title: "She raised her hand too early", scene: 'council', speaker: 'petitioner', speakerName: "Ottilie Reave, a candle maker", cause: false,
  text: `Lanternford, the free city, has voted not to fight on your side, by one single vote. That vote is sitting in your corridor, crying. Ottilie Reave, who makes candles, was for you. But she raised her hand at the wrong moment. She thought that they were still voting about the pigs.\nThey will vote again if you complain in writing. But they would print the reason, with her name, and sell it in the street.`,
  options: [
    { id: 'object', label: "Demand a new vote", hint: 'You would win it. The whole city would laugh at her.',
      effects: [{ ally: 'lanternford' }, { honor: -4, why: "You could have spared her that." }, { rel: 3, house: 'lanternford',
      why: "Thirty of them were ashamed of the first vote." }],
      advocate: 'chancellor', outcome: `The second time you win by thirty votes. It is all in print, with her name, and with the pigs. Boys grunt when Ottilie walks down the street. She sends you a dozen candles, because she is so sorry. She has sent the boys some too.`,
      council: { chancellor: ["We'll win it. She'll pay for it every time she leaves her house.", "We'll win it, and in a week nobody will remember why we had to ask.", "No boy in the world forgets a story with pigs in it."] } },
    { id: 'thank', label: "Accept it, and comfort her", hint: "You lose the city's soldiers. Her name won't be printed.",
      effects: [{ rel: 9, house: 'lanternford' }, { honor: 4,
      why: "You lost by mistake, and you were kind about it." }, { mat: 10, scale: true }],
      outcome: `You tell her about the day when you knighted the wrong man. She laughs, with her nose running. A month later a cart comes from Lanternford with two thousand good candles, and no bill. Everybody in her ward has signed the lid: "We were for you."`,
      council: { whisperer: ["Word will get around. They'll like you better than if you had won.", "They'll think that we never cared how they voted.", "Ottilie told them everything herself, even about the pigs, and how you had comforted her."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the Stonekin
decision({
  id: 'stone_answer', kind: 'house', act: [1, 2], title: "Help that came 60 years late", scene: 'snow', speaker: 'stonekin',
  when: S => between(S, 3, 26) && calm(S, 'stonekin'),
  text: `Elder Dagny of the Stonekin, the miners in the mountains, is standing at your door with a company of axemen. "Yes," she says. That is her answer. It takes {chancellor}, your chancellor, half the night to find the question.\nSixty years ago the Baron of Varkald, your neighbour, stood at the gate with his army, and your grandfather wrote to her people: "Will you come?" They went inside to think. Now they have come. "Where shall we stand?" asks Dagny.`,
  options: [
    { id: 'over', label: "Tell her that it's long over", hint: "They have come a long way for nothing.",
      effects: [{ rel: 11, house: 'stonekin' }, { honor: 4,
      why: "You told her the truth, and sent a whole company home." }, { lords: -2, why: "They would have kept the axemen." }],
      outcome: `Dagny thinks about it in the open door, with the wind blowing in around her. "Did your grandfather win?" she asks. He did, you tell her. "Good," says Dagny. "Then we weren't late." They all turn around at the same time, and walk home.`,
      council: { marshal: ["She won't mind. To her people sixty years isn't long.", "She'll be insulted. Nobody likes to march for nothing.", "They had only wanted to know if he still needed them."] } },
    { id: 'wall', label: "Let them guard your wall", hint: "You get a company of axemen, as long as you don't explain.",
      effects: [{ unit: 'axemen', n: 1, sure: true }, { grain: -10, scale: true }, { honor: -4,
      why: "You see them stand there every day, and you say nothing." }],
      advocate: 'marshal', outcome: `They take the north side, and stand there, looking out. You mean to explain it at supper. At the end of the month you still haven't done it. "Quiet today," says Dagny whenever you come up. She begins to think that your grandfather was easily frightened.`,
      council: { marshal: ["They'll stand there for as long as we feed them. They won't ask why.", "They'll see in a week that there's no enemy, and go home.", "They had thought about it for sixty years. They weren't going to leave after a week."] } },
    { id: 'bridge', label: "Send them against Varkald", hint: "Another Baron sits there now. But he still takes toll from you.",
      req: S => (loose(S, 'varkald') || status(S, 'varkald') === 'war' ? null : 'The Baron isn\'t an enemy of yours any more.'),
      effects: [{ power: -1, house: 'varkald',
      why: "The soldiers at his bridge say that it's haunted, and have gone home." }, { rel: -16, house: 'varkald' }, { rel: 6, house: 'stonekin',
      why: "They had waited sixty years to be useful." }, { commons: 4,
      why: "For a month nobody pays toll on that bridge." }],
      outcome: `They don't hurt anybody. They pick up the Baron's tollhouse, with his men inside, carry it over the river, and put it down facing the other way. Then they go home. The Baron writes to ask what he has done. This week, he means.`,
      council: { marshal: ["They'll do him some damage, and he'll blame us for it.", "They'll kill every man on that bridge. It will mean war.", "Dagny saw four men playing cards, and didn't have the heart to hurt them. Nobody declares war because his tollhouse has moved."] } },
  ], speakerName: "Elder Dagny, of the Stonekin",
});
decision({
  id: 'stone_axes', kind: 'house', act: [1, 2, 3], title: "The stones in their pockets", scene: 'kitchen', speaker: 'stonekin',
  when: S => between(S, 5, 30) && calm(S, 'stonekin') && S.res.grain >= 30,
  text: `Elder Dagny of the Stonekin, the miners in the mountains, will lend you soldiers for grain. For each man she wants as much grain as he weighs. She has brought a big pair of scales.\nThe men are terribly thin. They have all made new holes in their belts, and they have put stones in their pockets, to be heavier. You can hear them knock together. Her people are starving, and she is too proud to tell you.`,
  options: [
    { id: 'stand', label: "Say nothing, and weigh them", hint: "You pay for the stones as well. You get two companies.",
      effects: [{ grain: -34, scale: true }, { unit: 'axemen', n: 2, sure: true }, { rel: 12, house: 'stonekin' }],
      advocate: 'warden', outcome: `The first man weighs as much as a young bull. "Heavy bones," says Dagny. "Yes," you say. It goes on until dark, and neither of you says another word. Afterwards there is a heap of stones behind the stable door, as high as your waist.`,
      council: { warden: ["She'll know that you saw it. She'll never forget that you said nothing.", "She'll think that we're easy to cheat. Next time they'll bring bigger stones.", "Dagny never thought that she had cheated you. She knew that you had seen it."] } },
    { id: 'pockets', label: "Make them empty their pockets", hint: "You pay for the men, and not for the stones. You get two companies.",
      effects: [{ grain: -16, scale: true }, { unit: 'axemen', n: 2, sure: true }, { rel: -16, house: 'stonekin' }],
      advocate: 'chancellor', outcome: `They stand in a row and lay the stones down in front of their feet. There isn't much left on the scales after that. The last one in the row is a boy of about fifteen. Then Elder Dagny empties her own pockets.`,
      council: { chancellor: ["We'll save half the grain. She'll never forgive us for it.", "She'll laugh. Everybody tries that on a merchant, and nobody minds being caught.", "It wasn't a trick. Her people were starving, and now everybody in your kitchen had seen it."] } },
    { id: 'gift', label: "Give them the grain", hint: "You get no soldiers. Her people have never taken a gift.",
      effects: [{ grain: -24, scale: true }, { rel: 8, house: 'stonekin' }, { honor: 4,
      why: "You gave it twice, and the second time nobody had to thank you." }],
      outcome: `Three days later the grain is back at your gate. "We don't do that," says the driver. So you let it fall off a cart, by accident, on their side of the border. In spring Dagny writes that they found some grain of yours. Sadly, they had to eat it.`,
      council: { warden: ["They'll send it back. We'll have to find another way to make them eat it.", "They're too hungry to say no. They'll take it and thank us.", "In the mountains you would sooner starve than be given something for nothing."] } },
  ], speakerName: "Elder Dagny, of the Stonekin",
});

// ---------------------------------------------------------------------------------------- the Drowned Fens
decision({
  id: 'maud_terms', kind: 'house', act: [1, 2], title: "A robber sits on your bed", scene: 'bedroom', speaker: 'fens',
  when: S => between(S, 4, 25) && loose(S, 'fens'),
  text: `Last night you locked your window. Now Cutter Maud, queen of the marsh robbers, is sitting on the end of your bed with a candle, eating your apple. "I'd never rob a friend, love," she says. So she has come to tell you what her friendship costs.\nShe wants two barrels of brandy every winter. She wants you to come to her birthday party, on a boat. And she wants to be a lady, with a title.`,
  options: [
    { id: 'shake', label: "Make her a lady", hint: "She won't rob you any more. Your lords will have to bow to her.",
      effects: [{ pact: 'fens' }, { gold: -18, scale: true }, { lords: -7,
      why: "Lady Denholm has to curtsey to the woman who stole her earrings." }],
      advocate: 'whisperer', outcome: `She says it twice, "Dame Maud", the second time in a deeper voice. Then she leaves by the window, out of habit. A week later a boat brings you a present from her. It's a bed, with somebody's coat of arms on it. It is still warm.`,
      council: { whisperer: ["She'll keep her word, in her own way. Your lords will choke on it.", "She'll be robbing you again by the end of the month. She's a thief.", "Maud robs everybody. But she has never in her life robbed a friend."] } },
    { id: 'enemies', label: "Ask what enemies have to pay", hint: "You let nobody threaten you in your own bed.",
      effects: [{ rel: -6, house: 'fens' }, { gold: -10, scale: true }, { lords: 5, why: "You didn't bargain with a robber." }],
      outcome: `Maud is hurt. "Enemies don't pay me anything," she says. "I just rob them." When she has gone you light a candle and look around the room. Of everything that you had two of, she has taken one.`,
      council: { marshal: ["She'll be hurt, and she won't go home with empty hands.", "She'll respect that. Robbers like somebody who isn't afraid of them.", "Maud hadn't come to threaten you. She really had wanted to be your friend."] } },
    { id: 'party', label: "Only promise to come to her party", hint: "One night on a robbers' boat. No brandy, and no title.",
      effects: [{ rel: 10, house: 'fens' }, { lords: -4,
      why: "You danced with people who have robbed every one of them." }, { commons: 3,
      why: "They tell the story of that party in every inn." }],
      outcome: `You sit next to Black Jory, a robber who cries when he drinks. At midnight Maud stands up to make a speech. She has had other rulers on her boats, she says, but they always came with soldiers. Then she has to cry as well.`,
      council: { whisperer: ["She'll be happier about that than about any title.", "Without the title she'll feel cheated, and she'll show it.", "Nobody from your world had ever come to her birthday without soldiers."] } },
  ], speakerName: "Cutter Maud, the robber queen",
});
decision({
  id: 'maud_wreck', kind: 'house', act: [1, 2], title: "Fifty people in chains", scene: 'marsh', speaker: 'fens',
  when: S => between(S, 6, 27) && calm(S, 'fens') && calm(S, 'merrow'),
  text: `A ship of the Merrow Bank has run aground in the marsh. By an old law, whatever lands on that mud belongs to Cutter Maud, queen of the marsh robbers. But this cargo is fifty people in chains. They owe the bank money, and were on their way to the salt pits, to work until it is paid.\nLady Ysolde, who owns the bank, wants them back. Maud has never stolen people before, and doesn't like it. You must judge.`,
  options: [
    { id: 'bank', label: "Give them back to the bank", hint: "They signed a contract. The bank will forgive you part of your debt.", agenda: 'merrow',
      effects: [{ rel: 10, house: 'merrow' }, { debt: -45, sure: true }, { honor: -7,
      why: "You sent fifty people to the salt pits, and were paid for it." }, { commons: -5, why: "Most of them owe money too." }],
      outcome: S => `They walk back onto the ship, one by one, and Mister ${clerk(S)}, the bank's clerk, ticks them off on his list. He has one too many. A baby was born on the mud on Tuesday. He thinks about it. Then he writes it down at the bottom, under "interest".`,
      council: { chancellor: ["The bank will be generous to us. People won't forget those chains.", "A contract is a contract. Most people will understand that. They've signed one too.", "They had signed one too. Every one of them could see himself on that ship."] } },
    { id: 'mud', label: "Let Maud set them free", hint: "By the old law they're hers. The bank loses all of them.",
      effects: [{ rel: 9, house: 'fens' }, { rel: -12, house: 'merrow',
      why: "Lady Ysolde had already counted them as paid." }, { commons: 4,
      why: "Fifty people who owed the bank are free." }],
      advocate: 'marshal', outcome: `Maud puts them ashore on the first dry land, and keeps the chains, because they are good iron. But a dozen of them won't get out of the boat. They ask what they have to do to become robbers. "Nothing, love," says Maud. "I never know how to stop them."`,
      council: { marshal: ["They'll go free, and some of them will stay with her. The bank will be furious.", "She'll sell them back to the bank within a week. She's a robber.", "Maud steals things, not people. The chains had made her feel sick."] } },
    { id: 'buy', label: "Pay the debts of all fifty", hint: "The bank gets its money, and they are free.",
      effects: [{ gold: -80, scale: true }, { commons: 9, why: "Fifty families have got somebody back." }, { rel: 3, house: 'merrow' }],
      advocate: 'chancellor', outcome: `On the bank's list a carpenter costs seven gold, and a grandmother two. On Friday all fifty are standing at your gate. An old woman at the front has already rolled up her sleeves. She wants to know where she can start to pay you back.`,
      council: { chancellor: ["It's a lot of money. They'll never forget who paid it.", "Once the chains are off they'll disappear. Nobody will even thank us.", "They had been in debt all their lives. They couldn't believe that it was over."] } },
  ], speakerName: "Cutter Maud, the robber queen",
});

// ---------------------------------------------------------------------------------------- whoever it is this time
// Six cards that any of several houses may bring. faces: { [house]: { title, text, when?, name | by (a petitioner, not the leader), a: { [option]: { label, hint, outcome, council?, effects?, why?, sure? } } } }.
// why: { lords: '...', rel: '...' (this house), 'rel:merrow': '...' (another), foe: '...' (whoever attacks them) } gives the option's effects, the shared ones as well, their reason at this house; sure: ['gold'] likewise.
// ctx.h is settled when the card arrives. The same house never brings the same card twice in a reign (flag <id>_<house>).
const say = (x, S, c) => (typeof x === 'function' ? x(S, c) : x);
const keyOf = e => (e.rel === undefined ? Object.keys(e).filter(k => k !== 'if')[0] : e.house === 'ctx' ? 'rel' : 'rel:' + e.house);
function told(e, a, shared) {
  const own = keyOf(e), k = shared && own.startsWith('rel:') ? 'foe' : own, why = (a.why || {})[k];
  return Object.assign({}, e, why ? { why } : {}, (a.sure || []).indexOf(k) >= 0 ? { sure: true } : {});
}
function voices(def, fit, faces) {
  const all = Object.keys(faces), face = c => faces[c && faces[c.h] ? c.h : all[0]];
  const ok = (S, h) => fit(S, h) && (!faces[h].when || faces[h].when(S));
  const free = S => all.filter(h => !flag(S, def.id + '_' + h) && ok(S, h));
  const { bounds, more, options, ...rest } = def;
  const part = (id, k) => (S, c) => say(face(c).a[id][k], S, c) || '';
  decision(Object.assign({
    kind: 'house', act: [1, 2], once: false, cooldown: 10,
    when: (S, c) => between(S, bounds[0], bounds[1]) && (c && faces[c.h] ? ok(S, c.h) : free(S).length > 0),
    setup: S => { const l = free(S), h = l[((S.seed || 0) + S.t * 7) % (l.length || 1)]; return h ? Object.assign({ h }, more ? more(S, h) : {}) : null; },
    title: (S, c) => say(face(c).title, S, c), text: (S, c) => say(face(c).text, S, c), speaker: (S, c) => (face(c).by ? 'petitioner' : faces[(c || {}).h] ? c.h : all[0]),
    speakerName: (S, c) => face(c).by || face(c).name,
    options: options.map(o => {
      const at = (h, l, shared) => l.map(e => Object.assign(told(e, faces[h].a[o.id], shared), { if: (S, c) => c.h === h && (!e.if || e.if(S, c)) }));
      return Object.assign({}, o, {
        label: part(o.id, 'label'), hint: part(o.id, 'hint'), outcome: part(o.id, 'outcome'), council: (S, c) => face(c).a[o.id].council || null,
        effects: [].concat(...all.map(h => at(h, o.effects || [], true).concat(at(h, faces[h].a[o.id].effects || [], false)))),
        hidden: all.map(h => ({ flag: def.id + '_' + h, if: (S, c) => c.h === h })).concat(o.hidden || []), more: false,
      });
    }),
  }, rest));
}

// ---------------------------------------------------------------------------------------- an insult
const mild = l => l.map(e => Object.assign({ if: (S, c) => c.h !== 'varkald' }, e)); // (Irontor's isn't: it brings effects of its own)
voices({
  id: 'house_insult', bounds: [3, 27], scene: 'hall',
  options: [
    { id: 'laugh', effects: mild([{ commons: 4 }, { lords: -4 }, { rel: 5, house: 'ctx' }]) },
    { id: 'back', effects: mild([{ commons: 3 }, { honor: -3 }, { rel: -3, house: 'ctx' }]), advocate: 'whisperer' },
    { id: 'hard', effects: mild([{ lords: 6 }, { dread: 3 }, { rel: -8, house: 'ctx' }]), advocate: 'marshal' },
  ],
}, (S, h) => loose(S, h) && rel(S, h) < 30, {
  varkald: {
    title: "An old man covered in dung", when: baron, name: "A letter from Baron Ulric",
    text: `Every summer the young men of Baron Ulric, your neighbour, play a game. One of them puts on a straw crown and pretends to be your grandfather. The others chase him over the bridge and throw dung at him.\nThis year they grabbed one of your own people off the road for it: old Reuben, a ploughman, who is seventy-one. He has come home with dung in his hair and a medal around his neck. Marvellous, writes the Baron.`,
    a: {
      laugh: { label: "Ask Reuben what he wants", hint: "He is still standing. Nobody has asked him yet.", effects: [{ commons: 5 }, { lords: -4 }, { rel: 2, house: 'ctx' }],
        outcome: `He only wants to know if he did it right. He has seen you just once, from the far side of a field, so he tried to run the way you would. "I fell down in the middle," says Reuben. "You wouldn't have." You help him take the medal off.`,
        council: { whisperer: ["He won't ask for revenge. He's ashamed, and he doesn't need to be.", "He'll want the Baron's head. Any man would.", "Reuben had only worried that he had made you look bad."] },
        why: { commons: "You asked Reuben before you asked your lords.", lords: "They wanted to hear about revenge.", rel: "The Baron is glad that you can take a joke." } },
      back: { label: "Cross that bridge yourself", hint: "In the straw crown. Two hundred young men are waiting with dung.", effects: [{ commons: 8 }, { lords: -7 }, { rel: 5, house: 'ctx' }],
        outcome: `The whole town has come to watch. You put on the straw crown, and you don't run. You walk. It's a long bridge. Two hundred young men stand there with their hands full, and nobody wants to be the first. At the far end the Baron holds out a towel.`,
        council: { whisperer: ["If you walk and don't run, I don't think they'll dare. Your lords will die of shame.", "They'll throw everything they have, and you'll come home looking like Reuben.", "It's easy to throw dung at a man who runs away. You walked."] },
        why: { commons: "Nobody will ever put that crown on a farmer again.", lords: "You wore a crown of straw, in front of Varkald.", rel: "The Baron loves nothing as much as courage." } },
      hard: { label: "Make the Baron's herald run", hint: "He is sixty. He only brought the letter.", effects: [{ dread: 7 }, { honor: -5 }, { lords: 5 }, { rel: -9, house: 'ctx' }],
        outcome: `The herald takes off his gold chain and gives it to your porter to hold. The first time he falls, everybody laughs. But he has to get to the other side, so he keeps getting up, and they keep throwing. After a while nobody is laughing any more.`,
        council: { marshal: ["The Baron will be furious. And our own people won't enjoy it for long.", "Everybody will have a good laugh, and then we're even.", "The herald was sixty. Every time he fell, it took him longer to get up."] },
        why: { dread: "Nobody wants to bring you a letter now.", honor: "He had done nothing but deliver the post.", lords: "An insult was paid back. They have waited years for that.", rel: "The Baron likes that old man." } },
    } },
  dravane: {
    title: "Twenty-six mistakes in red ink", name: "A letter from Queen Seraphine",
    text: `You wrote a letter to Queen Seraphine of Dravane, the strongest ruler in the land. She has sent it back. She has corrected it in red ink, like a teacher. There are twenty-six mistakes. At the bottom she has written: "Much better. Who helped you?"\nBefore she sent it, she read it aloud at dinner, in front of her whole court. They laughed a lot, says her herald. He is waiting for your answer.`,
    a: {
      laugh: { label: "Write it again, correctly", hint: "You learn from her, and you let her see it.",
        outcome: `The letter comes back within a month. There is only one word under it: "Good." You are ashamed of how much you like it. {chancellor}, your chancellor, finds you holding it up to the window, to see if she has written anything on the back.`,
        council: { whisperer: ["She'll be pleased with you. Your lords won't be.", "She'll read that one aloud too, and they'll laugh even louder.", "The Queen laughs at people who are offended. You weren't."] },
        why: { commons: "They like a {ruler} who isn't too proud to learn.", lords: "They don't want you to do homework for Dravane.", rel: "The Queen has always wanted a good pupil." } },
      back: { label: "Find a mistake in one of hers", hint: "It may take all night. She doesn't make mistakes.",
        outcome: `You sit up until three in the morning, and you find one: a comma. You send it to her with a red ring around it. She doesn't answer. But you hear that she has had her old teacher fetched from the coast, at the age of eighty, to explain it.`,
        council: { whisperer: ["If there is a mistake in there, it will hurt her more than a lost battle.", "She won't even notice. She has a kingdom to run.", "The Queen had never made a mistake before. Now somebody knew of one."] },
        why: { commons: "There is a song about the comma by now.", honor: "A whole night, to get even about a comma.", rel: "Nobody had ever corrected the Queen before." } },
      hard: { label: "Make her herald apologize", hint: "On his knees. He only brought the letter.",
        outcome: `He does it beautifully. He has apologized at six courts since the spring, he tells you, while he gets up and brushes off his knees. There is also a longer one, with tears, if you would like to hear that.`,
        council: { marshal: ["Your lords will enjoy it. The Queen won't forget it.", "He'll refuse, and we'll have to throw him out.", "He had done it at six courts already. It's half of his work."] },
        why: { lords: "They liked to see Dravane on its knees, even if it was only a herald.", dread: "You made a royal herald kneel.", rel: "He was on his knees, and he was wearing her colours." } },
    } },
  lanternford: {
    title: "The comedy about you", name: "A letter from Speaker Tarn",
    text: `In Lanternford, the free city, they are playing a comedy about you. It has been running for six weeks, and every night it's full. You are played by a fat man called Oswald Reed, and people like it best when he falls over the throne.\nSpeaker Tarn, who leads the city, writes that she is terribly sorry. But it's a free city. And she has only seen it twice. She has sent you a ticket.`,
    a: {
      laugh: { label: "Go and see it", hint: "You would sit in the second row, where he can see you.",
        outcome: `He sees you, and forgets to fall over. He plays the rest of it quietly. By the end he is somebody whom you would follow anywhere, and nobody in the theatre coughs. They stop the play that same week. It isn't funny any more, they say.`,
        council: { whisperer: ["I don't think that they'll laugh much, with you in the room.", "They'll laugh twice as loud, because you're there.", "It's easy to laugh at somebody who isn't in the room."] },
        why: { commons: "You sat between a baker and his wife, and shared their nuts.", lords: "None of them would have gone there.", rel: "You came to their city, and you clapped." } },
      back: { label: "Put on a comedy about them", hint: "There is a lot of voting in it.",
        outcome: `Your play is called "The Vote", and it takes five hours. The whole council of Lanternford comes to see it. They don't laugh once. They take notes. On the way out Speaker Tarn tells you that she has never seen a meeting so well run.`,
        council: { whisperer: ["They won't find it funny. Nobody likes to see himself on a stage.", "They'll laugh until they cry. These people can laugh at themselves.", "They hadn't noticed that it was a joke. They had seen a good meeting."] },
        why: { commons: "For a week the whole town talks about nothing else.", honor: "You had nothing better to do than to get even.", rel: "Two of the councillors have complained about the noses." } },
      hard: { label: "Demand that they stop the play", hint: "They would have to vote on it.",
        outcome: `The city votes, and the play is stopped. The week after that there is a new one, about a ruler who can't take a joke. Oswald Reed doesn't fall over in it. He sits there for an hour and is offended. People come from the coast to see it.`,
        council: { marshal: ["They'll stop this one. Then they'll write another, and it will be worse.", "They'll stop it, and that will be the end of the matter.", "You had given them the best joke of all, and they used it."] },
        why: { lords: "Nobody should laugh at a crown and get away with it.", dread: "You closed a theatre in a city that isn't even yours.", rel: "They don't like to be told what they may laugh at." } },
    } },
  fens: {
    when: S => owns(S, 'harrowdale'), name: "A letter from Cutter Maud",
    title: "Your flag on a robber's boat",
    text: `Cutter Maud, queen of the marsh robbers, has stolen the big flag from your gatehouse and made a sail out of it. Since Sunday she has been sailing up and down the river at Harrowdale, your farming valley.\nIt's a very good sail, she writes. There is only one thing wrong with it. In every village people think that it's you. They run down to the river and cheer, and they throw flowers and eggs into her boat.`,
    a: {
      laugh: { label: "Let her keep the flag", hint: "Then she has to be you for a while.",
        outcome: `It gets worse for her. She has had to open a fair, and settle a quarrel about a hedge. On Thursday they brought her a sick boy to lay her hand on. Then Maud brings the flag back. "I don't know how you stand it, love," she says.`,
        council: { whisperer: ["She'll find out what it's like to be you. She won't keep it for long.", "We'll never see that flag again. It's the best sail she ever had.", "People brought her their quarrels and their sick. She hadn't thought of that."] },
        why: { commons: "Somebody had finally come to visit those villages.", lords: "For a week a robber queen ruled half the valley.", rel: "Maud feels sorry for you now." } },
      back: { label: "Steal your flag back", hint: "Six men and a flat boat, to her house, by night.",
        outcome: `Your men go in at night, and come home in triumph with a huge wet bundle. At sunrise it goes up on your gatehouse, with trumpets. At noon a message comes from Maud. That isn't your flag, she writes. It's her aunt's nightgown, and it was hanging there to dry.`,
        council: { whisperer: ["They'll bring something home. In that marsh, at night, who knows what it will be.", "It will be easy. She sleeps like a log, and nobody guards the house.", "It was dark, and on a washing line a big nightgown looks just like a flag."] },
        why: { commons: "The whole town comes to look at the nightgown.", honor: "A {ruler} who steals washing off the line.", rel: "Her aunt is very angry." } },
      hard: { label: "Shoot at her boat", hint: "The people on the river bank think that it's you.",
        outcome: `The first arrow goes through the middle of your flag. All along the river the cheering stops, because they had thought that it was you out there. Maud stands up, bows to you, and sails home. She has never had the hole mended.`,
        council: { marshal: ["You'll be rid of her. The people on the bank won't understand it.", "They'll cheer even louder when they see you chase off a robber.", "They had never seen you up close. They thought that somebody was shooting at you."] },
        why: { lords: "A thief is a thief, whatever she is sailing under.", dread: "You shot at your own flag.", rel: "Maud had only wanted to tease you." } },
    } },
});

// ---------------------------------------------------------------------------------------- a man at the back gate
voices({
  id: 'house_defector', bounds: [5, 27], scene: 'wall',
  options: [
    { id: 'keep', effects: [{ rel: -8, house: 'ctx' }], advocate: 'warden' },
    { id: 'back', effects: [{ rel: 8, house: 'ctx' }, { honor: -3 }], advocate: 'chancellor' },
    { id: 'use', effects: [{ honor: -2 }], advocate: 'whisperer' },
  ],
}, calm, {
  varkald: {
    title: "He charged for the coffin", when: baron, by: "Sergeant Orrick, a toll collector",
    text: `Sergeant Orrick has collected toll for Baron Ulric, your neighbour, for twenty years. Last week a woman came over his bridge with a coffin on a cart. He charged her for the wheels. She paid, and said thank you.\nHe couldn't forget it. Now he has run away, and is standing at your back gate with the toll bar on his shoulder. "I'd like to hold a door open for people," he says. "Have you got one?"`,
    a: {
      keep: { label: "Give him a door", hint: "At the house for the poor. The Baron will miss his sergeant.", effects: [{ commons: 5 }],
        outcome: `He opens the door before people have knocked. He can hear them outside, he says, while they are still making up their minds. In the evening somebody has to go and tell him that he may close it now.`,
        council: { warden: ["He'll be the best doorman in the land. The Baron won't like it.", "He'll be charging them for the door by the end of the month.", "He was still thinking about that coffin. He never wanted to see a coin in his hand again."] },
        why: { commons: "The poor of the town have never been let in so politely.", rel: "The Baron has lost a sergeant and a toll bar." } },
      back: { label: "Send him back to the Baron", hint: "With the toll bar. That belongs to the Baron too.", effects: [{ lords: 2 }],
        outcome: `The Baron forgives him, shouting, and puts him back on the same bridge. But whenever somebody comes with a coffin now, the sergeant has just gone to dinner, and has left the bar open. The Baron has noticed it. For once he doesn't shout.`,
        council: { chancellor: ["The Baron will shout at him for an hour, and be glad to have him back.", "The Baron will hang him, as a warning to the others.", "The Baron shouts at everybody. He needs men who can count."] },
        why: { honor: "He had come to you for help.", lords: "They don't like it when servants simply walk away." } },
      use: { label: "Send him back as your spy", hint: "Twenty years on that road, and an honest face.", effects: [{ rel: 4, house: 'ctx' }, { gold: 12, scale: true }],
        outcome: `He is the worst spy that you have ever had. Once a month he tells you everything that the Baron is planning. Then he goes home and tells the Baron everything that you are planning. It's only fair, says Sergeant Orrick.`,
        council: { whisperer: ["He's too honest for it. We'll hear a lot, and so will the Baron.", "With that face nobody will ever suspect him. He'll be the best that we have.", "He has an honest face because he's honest. He told both of you everything."] },
        why: { honor: "He wanted to hold a door, and you made a spy of him.", rel: "The Baron likes to hear from you once a month.", gold: "He knows which of your merchants cheat on the road." } },
    } },
  merrow: {
    title: "The clerk who can't stop counting", by: "Rowley Orr, a clerk at the bank",
    text: `Rowley Orr was a clerk at the Merrow Bank for eighteen years. He knows how much everybody owes, and he can't get it out of his head. In every face he sees a number. He says them in his sleep.\nSo he has run away, and has walked to your gate in his slippers. Lady Ysolde, who owns the bank, will want him back. "Do you have any work," he asks, "where nothing has to be added up?"`,
    a: {
      keep: { label: "Let him work in your garden", hint: "Only beans, and nothing to add up. The bank won't like it.", effects: [{ grain: 8 }, { commons: 2 }],
        outcome: `He is happy there. In the evenings you see him walk between the rows and touch every bean plant on the head, with his lips moving. There are eleven hundred and six. One of them has owed him a bean since May. He is giving it until Friday.`,
        council: { warden: ["He'll be happier with dirt on his hands. I don't think that it will cure him.", "Give him a month in the sun, and he'll forget every number he ever knew.", "He had counted for eighteen years. He couldn't stop just because it was beans."] },
        why: { commons: "He gives his beans to whoever owes the most.", rel: "Lady Ysolde doesn't like her numbers to walk around." } },
      back: { label: "Send him back to the bank", hint: "Lady Ysolde will pay you well for him.", effects: [{ debt: -30 }], sure: ['debt'],
        outcome: `Lady Ysolde is grateful, and takes something off your debt. Rowley Orr is back at his old desk, she writes, and seems much better. They have turned the desk around, so that he sits with his face to the wall.`,
        council: { chancellor: ["She'll be very grateful. A clerk who talks is worse for her than a robber.", "She'll say thank you, and that's all. What is one clerk to her?", "That clerk knew what everybody owed, and he had begun to say it aloud."] },
        why: { honor: "He had asked you for help." } },
      use: { label: "Ask him what your lords owe", hint: "He would tell you all of it, and feel much lighter.", effects: [{ lords: -5 }, { dread: 6 }, { gold: 25, scale: true }],
        outcome: `It takes him all night. Then he puts his head on your table and sleeps like a baby. At dinner you pass Lord Garrick the salt, and tell him not to worry about the money that he owes on the thirtieth. He turns white, and can't get the lid off.`,
        council: { whisperer: ["He'll tell you everything. Your lords will be afraid of you, and hate you for it.", "He'll tell you everything, and your lords will never know that you know.", "You couldn't keep it to yourself. You told Lord Garrick at dinner."] },
        why: { honor: "You used a sick man.", lords: "Lord Garrick has warned all the others.", gold: "Two lords have suddenly remembered to pay their taxes." } },
    } },
  dravane: {
    title: "Six days to take your castle", by: "Colonel Rusk, who ran away",
    text: `Colonel Rusk is an officer of Queen Seraphine, the strongest ruler in the land. She asked him for a plan to take your castle, and it's the best work that he has ever done. It takes six days.\nIt begins with a fire in your hospital. While everybody runs to save the sick, the Queen's men climb the wall. Since he wrote that down, he can't sleep. Now he is at your back gate, in the rain, without a horse.`,
    a: {
      keep: { label: "Let him strengthen your walls", hint: "He knows every weak place. The Queen will want him back.", effects: [{ fort: 1, p: 'seat' }, { gold: -20, scale: true }, { lords: -2 }],
        outcome: `He goes around with a piece of chalk and makes a cross wherever something would have happened, and the masons come after him. The last cross is on the hospital. The nurses ask him in, out of the rain. He stands at the door and shakes his head.`,
        council: { warden: ["He'll mend what he can. The Queen won't like it, and he still won't sleep.", "It's a trick. He'll have a good look at our walls, and go straight back to her.", "He hadn't slept since he wrote down the word 'hospital'. Nobody can pretend that."] },
        why: { lords: "They don't like to see an officer from Dravane on your wall.", rel: "He had her best plan in his head when he left." } },
      back: { label: "Send him back to the Queen", hint: "She is a dangerous neighbour. He had come to warn you.",
        outcome: `The Queen thanks you. He had been looking tired, she writes. Under her name she has added something: "It only takes five days now. He was so unhappy about your hospital that he has found a way to do it without."`,
        council: { chancellor: ["She'll thank us for him. And she'll still have the plan.", "She'll be so ashamed of that plan that she'll burn it.", "The Queen doesn't burn good work. She asks for it to be made better."] },
        why: { honor: "He had come to warn you, and you sent him back." } },
      use: { label: "Have him plan an attack on her", hint: "How to take the Queen's own castle. He was born beside it.", effects: [{ dread: 4 }, { rel: -5, house: 'ctx' }, { lords: 3 }],
        outcome: `It takes him a month, and it's even better than the other one. He brings it in both hands. Then he sees how pleased you are, and all the colour goes out of his face. In the morning the plan is ashes in the fireplace, and he is gone.`,
        council: { whisperer: ["He can do it. I don't know if he can live with it.", "He'll be glad to do it. It's his chance to make up for the other one.", "One plan like that had already cost him his sleep. You had asked him for a second."] },
        why: { honor: "You asked him for the very thing that he had run away from.", dread: "It gets around that you know how to take Drakespire.", lords: "For a whole month they could dream of taking Drakespire.", rel: "The Queen has heard what he was working on." } },
    } },
  sarn: {
    title: "She forgot to say thank you", by: "Rosalind, a young priest",
    text: `Rosalind is seventeen, and a priest in the holy city of Sarn. When she was five, the Luminary healed her with his fire. Every morning since then, when the first bell rang, she has knelt down and thanked him.\nOne morning last month she didn't do it, to see what would happen. Nothing happened. It frightened her so much that she ran away, and now she is at your back gate. The Luminary will be worried sick, she says.`,
    a: {
      keep: { label: "Find her a bed", hint: "Far away from any bell. The Luminary will miss her.", effects: [{ commons: 4 }, { keepers: -2 }],
        outcome: `For a week she sleeps until noon. Then, early one morning, Cook hears a voice in the kitchen. It's Rosalind, and she is saying thank you to a cabbage. It feels quite different, she explains. The cabbage wasn't expecting it.`,
        council: { warden: ["She'll sleep for a week. Then she'll find something else to be thankful for.", "She'll be back in Sarn within a month. She doesn't know how to live without him.", "She liked to say thank you. She only didn't like that she had to."] },
        why: { commons: "The whole kitchen is fond of her.", keepers: "You don't run away from the man who healed you, say your priests.", rel: "The Luminary asks about her in every letter." } },
      back: { label: "Send her home to Sarn", hint: "He has looked after her since she was five.", effects: [{ keepers: 3 }],
        outcome: `The Luminary meets her at the gate himself. He isn't angry. She has missed thirty-three mornings, he tells her, and he has kept them all for her. They do them that same night, on the stone floor, one after the other.`,
        council: { chancellor: ["He won't shout at her, and he won't hit her. But she'll pay for it.", "He'll be so glad to see her that he'll let her sleep until noon.", "He had counted every single morning that she had missed."] },
        why: { honor: "She had run to you, and you sent her back.", keepers: "She is where she belongs, they say." } },
      use: { label: "Ask what he says about you", hint: "She used to write his letters for him.", effects: [{ keepers: -2 }, { rel: -3, house: 'ctx' }, { fort: 1, p: 'seat' }],
        outcome: `He never says a hard word, Rosalind tells you. He is only sorry for people. He keeps a list of towns that he is sorry for, and his army will visit them in that order. You used to be the twelfth. Now you are the second.`,
        council: { whisperer: ["She has copied all his letters. We'll learn something that we won't like.", "She'll tell us that he prays for you. He never says anything but kind words.", "They were kind words. He's very sorry for the towns that his army will visit."] },
        why: { honor: "She is seventeen, and you made her tell on him.", keepers: "What she copied was not for your ears, they say.", rel: "The Luminary knows who used to write his letters.", fort: "Your masons begin on the walls that same week." } },
    } },
});

// ---------------------------------------------------------------------------------------- an army at the border
voices({
  id: 'house_passage', bounds: [6, 26], scene: 'field',
  options: [
    { id: 'let', effects: [{ rel: 9, house: 'ctx' }], advocate: 'chancellor' },
    { id: 'no', effects: [{ rel: -9, house: 'ctx' }], advocate: 'marshal' },
    { id: 'odd', effects: [], advocate: 'whisperer' },
  ],
}, (S, h) => calm(S, h) && owns(S, 'harrowdale'), {
  varkald: {
    title: "Six hundred men on tiptoe", when: S => baron(S) && !!status(S, 'merrow'), name: "Baron Ulric, your neighbour",
    text: `Baron Ulric of Varkald, your neighbour, is at your border with six hundred soldiers. He wants to cross Harrowdale, your farming valley, by night, and attack Lady Ysolde, who owns the bank. It's a surprise, he says, in a voice that carries for a mile.\nHis men have tied cloth around their drums, and are holding their fingers to their lips. One of them is holding a cow's mouth shut. If you let them pass, she will ask who did.`,
    a: {
      let: { label: "Let them through", hint: "You were asleep, and saw nothing. They march through your fields.", effects: [{ rel: -7, house: 'merrow' }, { unrest: 5, p: 'harrowdale' }],
        outcome: `They knock down two barns, but nobody says a word. They get through the whole valley in the dark, on the tips of their toes. At the far border one of them sneezes. "BLESS YOU!" roars the Baron. On Lady Ysolde's side every window lights up.`,
        council: { chancellor: ["They'll do some damage. And Lady Ysolde will find out which way they came.", "It will be over by morning, and nobody will know that we were awake.", "The Baron can do many things. He can't be quiet."] },
        why: { 'rel:merrow': "She knows whose fields they came through.", unrest: "Two barns are gone, and nobody slept." } },
      no: { label: "Send them home", hint: "Your fields stay whole. He has practised this for weeks.", effects: [{ lords: 5 }],
        outcome: `It was only an idea, says the Baron. He takes the cloth off his drums and goes home by the road, with music. So that it isn't all wasted, he writes to Lady Ysolde and tells her that he would have beaten her.`,
        council: { marshal: ["He'll be disappointed, and he'll go home. Our fields will be safe.", "He'll come through anyway. He has six hundred men, and he doesn't like a no.", "It was meant to be a surprise. Now that you knew of it, it was spoiled."] },
        why: { lords: "No foreign army walks through your land." } },
      odd: { label: "Make him pay a toll", hint: "So much for each man, and something for the cow.", effects: [{ gold: 40, scale: true }, { rel: -3, house: 'merrow' }, { commons: 2 }], sure: ['gold'],
        outcome: `The Baron turns purple. All his life he has been the one who takes the toll. Then he gets off his horse, walks once around your table, and pays to the last penny. "So that's what it feels like," he says. He asks for a receipt, for his grandson.`,
        council: { whisperer: ["He'll be too surprised to say no. I think that he'll even like it.", "He'll never pay. He'll turn around and go home in a rage.", "There is nothing in the world that the Baron respects as much as a toll."] },
        why: { commons: "Every farmer who has ever paid him laughs for a week.", 'rel:merrow': "Lady Ysolde hears what you were paid for it." } },
    } },
  dravane: {
    title: "The Queen has counted your gates", name: "A letter from Queen Seraphine",
    text: `Queen Seraphine of Dravane, the strongest ruler in the land, wants to send two thousand soldiers across Harrowdale, your farming valley. They only want to get to the other side, she writes. They'll bring their own water, and they'll shut every gate behind them.\nSo that they don't forget one, she has made a list of your gates. There are a hundred and twelve. {chancellor}, your chancellor, had always thought that there were a hundred and ten.`,
    a: {
      let: { label: "Let them march through", hint: "They will be very careful. They will also see everything.", effects: [{ lords: -4 }, { unrest: 5, p: 'harrowdale' }],
        outcome: `They cross the valley in a day and a night, all in step, and don't break a twig. One gate had been hanging crooked for years. They have mended it. People come out of their houses to look at it. Then they go back inside and lock their doors.`,
        council: { chancellor: ["They won't do any damage. People will be frightened all the same.", "People will be glad. No army has ever been so polite to them.", "An army that mends your gate has had a good look at it."] },
        why: { lords: "Two thousand soldiers marched past their houses, and nobody could have stopped them.", rel: "You trusted her, and the Queen has noted it." } },
      no: { label: "Make them go around", hint: "It's sixty miles further.", effects: [{ lords: 5 }],
        outcome: `They go around. At every crossroads along your border a man in black stands still and looks in at you, until the last of them has gone by. "Of course," writes the Queen. "I only asked."`,
        council: { marshal: ["They'll take the long way. And she'll let us see that she could have taken the short one.", "She'll come through anyway. You don't say no to two thousand men.", "She hadn't needed the road. She had wanted to hear what you would say."] },
        why: { lords: "You said no to Dravane, and your castle is still standing." } },
      odd: { label: "Ask a penny for every gate", hint: "You let them through, and you keep her list.", effects: [{ rel: 3, house: 'ctx' }, { fort: 1, p: 'harrowdale' }, { lords: -3 }],
        outcome: `She sends a hundred and twelve pennies, and the list. {marshal}, your marshal, spends a week looking for the two gates that nobody knew of. His men find one behind a haystack. They never find the other. But the Queen has paid for it, so it must be there.`,
        council: { whisperer: ["She'll pay. And that list is worth far more to us than the money.", "She'll be insulted, and keep her list to herself.", "It amused her. She would have paid more, to watch you look for the last gate."] },
        why: { lords: "They would have asked for a lot more than that.", fort: "All the gates that you know of have locks now." } },
    } },
  sarn: {
    title: "Three thousand with candles", when: S => !revealed(S) && owns(S, 'lastlight'), name: "A letter from the Luminary",
    text: `The Luminary of Sarn, the holy man, can't sleep. Near Lastlight, your fort in the north, there is an old shrine without a roof, and no fire burns in it. He asks you to let his people cross your land and light it. He means three thousand soldiers, each with a candle.\nIt won't take long, he writes. Only a few of them would stay there, so that it doesn't go out. He doesn't say how many a few are.`,
    a: {
      let: { label: "Let them light the shrine", hint: "A holy fire beside your fort. A few of his soldiers stay with it.", effects: [{ keepers: 8 }, { lords: -5 }],
        outcome: `It burns beautifully. You can see it from the north road, and the carters take off their hats to it. Two hundred of his people are still up there, to look after it. They have begun to build a wall around it. It's only for the wind, they say.`,
        council: { chancellor: ["Your priests will be happy. And there will be more than a few of them.", "A handful will stay up there, and buy their bread from us all year.", "To the Luminary two hundred soldiers are a few."] },
        why: { keepers: "The old shrine is burning again, after a hundred years.", lords: "There are soldiers from Sarn beside your fort.", rel: "The Luminary can sleep again." } },
      no: { label: "Don't let them in", hint: "The shrine stays dark. Nobody settles down beside your fort.", effects: [{ lords: 4 }, { keepers: -5 }],
        outcome: `They don't argue. They sit down along your border, all three thousand of them, with their candles, and for six nights they do nothing at all. Whole villages walk out to look at them. On the seventh night it rains, and they go home.`,
        council: { marshal: ["They won't fight. They'll sit there until everybody has seen them.", "They'll be gone by the morning. No army sits in a field for nothing.", "They didn't want to fight. They wanted to be seen."] },
        why: { lords: "No foreign soldiers came near your fort.", keepers: "Your priests would have liked to see that shrine burning again.", rel: "The Luminary had only asked for a light, he says." } },
      odd: { label: "Let in one man with one candle", hint: "Your sergeant will walk with him.", effects: [{ keepers: 4 }, { commons: 4 }, { lords: -2 }],
        outcome: `They send the youngest. He walks through your whole country with one hand around the flame, and people come to their doors to see him. On the last hill the wind blows it out. He is crying too hard to see that your sergeant lights it again, with his pipe.`,
        council: { whisperer: ["He asked for a light, so he can't say no. People will love to see it.", "He'll refuse. He doesn't care about a candle. He wants his soldiers up there.", "He had written that it was only about the light. So he had to send one."] },
        why: { keepers: "The old shrine has its light again.", commons: "They all want to have been the one who opened the door to him.", lords: "They would have liked a plain no." } },
    } },
  lanternford: {
    title: "An army lost in your barley", name: "Alderman Fisk, their captain",
    text: `The army of Lanternford, the free city, is standing in your barley at Harrowdale. They had set out for a war. But in Lanternford they vote on everything, and so they have voted at every crossroads for two weeks. Now they are lost.\nAlderman Fisk, their captain, asks if they may cross your land to get home. He would also like to know whose land it is. Somebody had suggested that they ask a farmer. It was voted down.`,
    a: {
      let: { label: "Give them a boy as a guide", hint: "With a flag, so that they can follow him.", effects: [{ commons: -2 }],
        outcome: `They line up behind the boy, and march off down the road in good order. He should be back by Sunday. At the end of the month he sends a letter. They have elected him to the city council, and he wants to know if he is allowed.`,
        council: { chancellor: ["They'll follow him home. I'm not sure that they'll give him back.", "He'll be home by Sunday, with a silver coin in his pocket.", "He had chosen a road without a vote. They had never seen anything like it."] },
        why: { commons: "His mother wants him back, councillor or not.", rel: "The whole army got home, and in only two days." } },
      no: { label: "Chase them out of your barley", hint: "Back the way they came. They would have to agree which way that is.", effects: [{ gold: 28, scale: true }, { grain: -6 }],
        outcome: `They debate which way that is. In the evening they are still debating, so your farmers bring out pies, at three times the price. By the morning there are two parties, and a third one in the ditch. Harrowdale has never had such a good week.`,
        council: { marshal: ["They have two hundred pikes, but they won't use them. They'll stand there and talk.", "They'll fight. You don't shout at two hundred men with pikes.", "To fight you they would have had to vote on it first."] },
        why: { rel: "Nobody in Lanternford likes to be shouted at." } },
      odd: { label: "Find them something to do", hint: "Two hundred strong men, and no war. Put it to a vote.", effects: [{ mat: 16, scale: true }, { unrest: -8, p: 'harrowdale' }, { grain: -8, scale: true }],
        outcome: `They vote for it. They mend a bridge, dig a pond, and settle who owns the wood at Reedwick. Two families had been fighting about it since your grandfather's time. Then somebody remembers that they had been on their way home.`,
        council: { whisperer: ["They only want to be asked. They'll vote for it, and they'll do it well.", "They'll talk about it for a month, and not lift a stone.", "It was the first thing in two weeks that all of them were for."] },
        why: { mat: "They dug up two cartloads of good stone." } },
    } },
});

// ---------------------------------------------------------------------------------------- a stronger house, being kind
const big = (S, h) => loose(S, h) && ((S.houses[h] || {}).power || 0) >= (h === 'varkald' || h === 'merrow' ? 5 : 8);
voices({
  id: 'house_kneel', bounds: [7, 27], scene: 'council',
  options: [
    { id: 'no', effects: [{ rel: -5, house: 'ctx' }, { lords: 5 }], advocate: 'marshal' },
    { id: 'soft', effects: [{ rel: 11, house: 'ctx' }, { lords: -6 }], advocate: 'chancellor' },
    { id: 'turn', effects: [], advocate: 'whisperer' },
  ],
}, big, {
  varkald: {
    title: "The Baron wants your crown", when: baron, name: "Baron Ulric, your neighbour",
    text: `Baron Ulric of Varkald, your neighbour, has grown stronger than you. He could send an army. Instead he has come himself, and he is kind about it. You look tired, he says. Give him your crown, and you may keep the castle and the cook.\nHe isn't joking. He has brought a cushion to carry it home on. Your lords sit there without a sound and look at you. "It's the weight," says the Baron. "I have a thicker neck."`,
    a: {
      no: { label: "Tell him no", hint: "The crown stays where it is. He is stronger than you.",
        outcome: `The Baron isn't offended. He had to ask, he says. He leaves you the cushion, in case you change your mind. It's a good one, of red velvet, with a dent in the middle for the crown. By Friday Cook's cat has had her kittens in the dent.`,
        council: { marshal: ["He'll go home without a fight. But he won't stop thinking about it.", "That means war. He'll be at our gate with his army within a month.", "He had wanted to be given a crown. He doesn't want to fight for one."] },
        why: { lords: "They had all held their breath, and you said no.", rel: "He had already made room for the crown at home." } },
      soft: { label: "Let him try it on", hint: "For an hour. He gets the crown, and the work that goes with it.",
        outcome: `He stands at the window in your crown. What is that smoke, he asks. You tell him, and what it will cost. And that long line of people? And that hole in the roof? After ten minutes he gives it back. "No wonder," he says, and pats your arm.`,
        council: { chancellor: ["One hour of your work will cure him. Your lords won't like to watch it.", "If he has it on his head once, we'll never get it back.", "He had only ever looked at the crown. He had never stood at that window."] },
        why: { lords: "They saw a Varkald with your grandfather's crown on his head.", rel: "He feels sorry for you now." } },
      turn: { label: "Tell him to kneel to you", hint: "You have the cushion. It would be good for his knees.", effects: [{ rel: -6, house: 'ctx' }, { lords: 5 }],
        outcome: `It's the funniest thing that he has ever heard. He tells it to your guard, to the stable boy, and to a man with a cow. By the bridge he has told it seven times. Then he stops laughing, turns his horse around, and counts your towers.`,
        council: { whisperer: ["He'll laugh all the way to the bridge. Then he'll think about it.", "He'll laugh about it for years, and like you better for it.", "The seventh time he told it, he heard what you had really said."] },
        why: { lords: "For once it was the Baron who was told to kneel." } },
    } },
  merrow: {
    title: "Your town, painted blue", when: S => owed(S) > 0, name: "A letter from Lady Ysolde",
    text: `Lady Ysolde of Merrow, who owns the bank, has sent you a beautiful map of your capital. Every house that belongs to her bank is blue. So is the bakery, so is the bridge, and so is all of Tallow Row, your poorest street. Your castle is still white.\nIt would look so much better finished, she writes. Give her the castle as well, and you would have no more debts. You could go on living there.`,
    a: {
      no: { label: "Hang the map in your hall", hint: "You don't sign. Everybody may come and see who owns their house.", effects: [{ commons: 4 }, { unrest: 5, p: 'seat' }],
        outcome: `They come all week. Nobody shouts. They look for their own door, put a thumb on it, and stand there for a while. On Sunday a stone goes through a window of the bank, and then another one. By the evening the bank has no windows left.`,
        council: { marshal: ["People will be angry, and not with us. Something will get broken.", "They'll shrug their shoulders. They all know whom they pay their rent to.", "Everybody had known about his own house. Nobody had known about all the others."] },
        why: { commons: "Nobody had ever told them how much of the town she owns.", lords: "Some of them found their own town house on it.", rel: "Somebody has to pay for the windows.", unrest: "The town has seen how much of it is blue." } },
      soft: { label: "Ask what the castle would cost", hint: "You only want to know. You don't want to sell.",
        outcome: `Lady Ysolde tells you to ask again next year, because the price is still falling. She has sent a second map, from the year when you were crowned. You lay one beside the other. The old one has only half as much blue. {chancellor}, your chancellor, has to sit down.`,
        council: { chancellor: ["She'll be glad that you asked. I don't think that we'll like the answer.", "It will be more than even she can pay. Then we'll know that we're safe.", "She doesn't have to pay more. She only has to wait, and the map turns blue by itself."] },
        why: { lords: "They heard that you had asked for a price.", rel: "Nobody asks for a price, she thinks, who would never sell." } },
      turn: { label: "Buy back one street", hint: "Tallow Row, the poorest one. You give the people their houses.", effects: [{ gold: -40, scale: true }, { commons: 8 }, { rel: 3, house: 'ctx' }],
        outcome: `You carry the papers from door to door. One old woman can't read hers, so she smells it. That night somebody takes a wet cloth to the map. In the morning Tallow Row is white, and so is the rest of the map, as high as a child can reach.`,
        council: { whisperer: ["She'll sell, if the price is right. That street will never forget it.", "She'll never sell. She doesn't want the money, she wants the town.", "Lady Ysolde has never in her life refused the full price."] },
        why: { commons: "A whole street sleeps in its own houses again.", rel: "You paid the full price, and on the day." } },
    } },
  dravane: {
    title: "A chair by the Queen's stove", name: "A letter from Queen Seraphine",
    text: `Queen Seraphine of Dravane, the strongest ruler in the land, thinks that you would be happier without a kingdom. Give it to her, she writes, and you get a seat in her council, the warm one beside the stove. You would never have to decide anything again.\n"When something went wrong, they would hate me for it," she writes, "and I'm used to that." There is a garden. You would sleep well. You only have to sign.`,
    a: {
      no: { label: "Don't sign", hint: "You keep your kingdom, and everything that comes with it.",
        outcome: `The Queen thanks you for your answer. She had to ask, she writes, and she would have been good to you. "But I am glad," she writes at the bottom. "If you had said yes, I would have had nobody left to write to."`,
        council: { marshal: ["She'll take it well. I think that she was hoping for a no.", "She'll take it as an insult. In a month her army will be here.", "She rules alone too. You were the only one she could write to about it."] },
        why: { lords: "They had thought for a moment that you would sign.", rel: "She is glad, but it was still a no." } },
      soft: { label: "Ask her about the garden", hint: "It's only a question. It sounds a little like a yes.",
        outcome: `Two weeks later a drawing arrives. She has made it herself. There are pear trees along a wall, and a bench in the sun. Two people are sitting on the bench, and neither of them is wearing a crown. You look at it for longer than you had meant to.`,
        council: { chancellor: ["She'll like the question. Your lords will hear of it, and think that you're leaving.", "It's a question about a garden. Nobody can make anything of that.", "There are two people on that bench, and your lords can see who they are."] },
        why: { lords: "They have seen the drawing on your desk.", rel: "Nobody had ever asked the Queen about her garden." } },
      turn: { label: "Offer her a chair in your kitchen", hint: "Beside Cook's oven. You mean it kindly.", effects: [{ rel: 5, house: 'ctx' }, { lords: -3 }],
        outcome: `Her herald refuses to write that down. He'll try to remember it, he says. You hear that he told her at dinner, with his eyes shut, in front of her whole court. The Queen put down her fork. "What sort of oven?" she asked.`,
        council: { whisperer: ["She'll be surprised. I don't think that anybody has ever offered her a chair.", "She'll have the poor herald whipped, and we won't get any more letters.", "Many people had offered the Queen a throne. Nobody had offered her a place beside an oven."] },
        why: { lords: "They don't want the Queen of Dravane in your kitchen." } },
    } },
  sarn: {
    title: "He would decide for you", when: S => !revealed(S), name: "The Luminary, a holy man",
    text: `The Luminary of Sarn, the holy man, knows that the light in your window burns all night, and it makes him sad. "Don't you ever want to put it down?" he asks. You could keep your crown and your castle. But whenever something was hard to decide, you would send it to him.\nAfter three days you would get the right answer. "You could sleep," he says. And then Sarn would rule here, says {marshal}, your marshal.`,
    a: {
      no: { label: "Tell him that you decide yourself", hint: "It will go on keeping you awake.", effects: [{ keepers: -3 }],
        outcome: `He blesses you, and your chair, and the stool in front of it. Then he writes down the date. He'll ask you again next spring, he says. He'll ask you every spring, for as long as it hurts.`,
        council: { marshal: ["He'll smile, and go home. And he'll be back.", "He'll be insulted. We'll see his soldiers at the border before the month is over.", "The Luminary is never in a hurry. Sooner or later everybody gets tired."] },
        why: { lords: "They don't want to be ruled from Sarn.", keepers: "Your priests would have liked to hear his answers.", rel: "He had meant it as a gift." } },
      soft: { label: "Send him one case, as a test", hint: "A small one: two families and some ducks.", effects: [{ commons: 4 }, { keepers: 5 }],
        outcome: `Two families in Reedwick have brought their quarrel about some ducks to you six times. After three days the Luminary sends one page. Both families cry, and hug each other. It's the right answer, too. You read it again and again, and lie awake until sunrise.`,
        council: { chancellor: ["It will be a good answer. That's what worries me. People will want more of them.", "He doesn't know these people. He'll get it wrong, and then we'll have our peace.", "He had listened to both families for three whole days. Nobody had ever done that before."] },
        why: { commons: "Everybody has a quarrel like that at home.", lords: "If he can settle the ducks, he can settle their taxes.", keepers: "They read his answer aloud in every shrine.", rel: "You asked him, and he was right." } },
      turn: { label: "Ask him who decides for him", hint: "Perhaps nobody has ever asked him that.", effects: [{ rel: -5, house: 'ctx' }, { honor: 4 }, { keepers: -3 }],
        outcome: `The fire does, he says at once. You ask him how it tells him. He lifts his hand to explain it, and stops. He goes home a day early. For a week now, writes his chaplain, he has been sitting in front of the fire, and nobody may cough.`,
        council: { whisperer: ["He'll say that it's the fire. I don't think that he has ever thought any further.", "He'll have an answer ready. He has an answer for everything.", "In all those years nobody had asked him how the fire speaks."] },
        why: { honor: "You asked a holy man an honest question.", keepers: "Your priests have begun to ask themselves the same thing." } },
    } },
});

// ---------------------------------------------------------------------------------------- a present, with something in it
voices({
  id: 'house_gift', bounds: [3, 27], scene: 'window',
  options: [{ id: 'act', advocate: 'warden' }, { id: 'tell', advocate: 'whisperer' }, { id: 'keep', advocate: 'chancellor' }],
}, (S, h) => calm(S, h) && rel(S, h) > -35, {
  varkald: {
    title: "The receipt in the helmet", when: baron, name: "A present from Baron Ulric",
    text: `Baron Ulric of Varkald, your neighbour, has sent you your grandfather's helmet. His own grandfather knocked it off him in a duel on a bridge. It's the greatest story of his family, and there is a song about it, with thirty verses. The Baron cried when he gave it away.\nYour armourer has found an old receipt in the lining. There never was a duel. The Baron's grandfather bought the helmet in a shop, second-hand, for sixpence.`,
    a: {
      act: { label: "Send him the receipt in secret", hint: "Nobody else will see it. He loves that song.", effects: [{ honor: 4 }, { rel: 6, house: 'ctx' }, { lords: -3 }],
        outcome: `For three weeks you hear nothing from the Baron, and nobody hears him sing. Then he comes to you, alone, in an old coat, and asks if he may hold the helmet. He turns it around in his hands. "He must have wanted one so much," he says.`,
        council: { warden: ["It will hurt him. But he'll remember that you told nobody else.", "He'll say that it's a forgery, and that you want to shame him.", "He knew the handwriting. It was his grandfather's."] },
        why: { honor: "You could have made the whole land laugh at him.", lords: "They would have loved to hear it read aloud." } },
      tell: { label: "Read it aloud at his feast", hint: "At the end of the song, when they are all standing.", effects: [{ dread: 5 }, { lords: 7 }, { rel: -20, house: 'ctx' }],
        outcome: `You read it slowly, so that the tables at the back can hear it too. Then it's so quiet that you can hear the fat drip into the fire. The Baron stands up. You have never seen him without a smile before. "Bring my guest a horse," he says.`,
        council: { whisperer: ["Your lords will tell the story for years. The Baron will never forgive you.", "He'll roar with laughter. He loves a joke, even about himself.", "He laughs about everything in the world, except his grandfather."] },
        why: { dread: "You did it at his own table.", lords: "They have had to listen to that song for forty years." } },
      keep: { label: "Say nothing, and thank him", hint: "Your grandfather goes on losing that duel in every inn.", effects: [{ rel: 13, house: 'ctx' }, { lords: -5 }],
        outcome: `At midwinter the Baron sings it for you himself, all thirty verses, with his arm around your neck. In the song your grandfather fights like a lion. Then he loses. At the end the whole hall drinks to you, because you take it so well.`,
        council: { chancellor: ["He'll love you for it. Your lords will have to stand there for all thirty verses.", "Now that he has given the helmet away, nobody will sing that song any more.", "Now he had a guest from the other family. He sang it louder than ever."] },
        why: { lords: "Thirty verses, and in every one of them your side loses." } },
    } },
  dravane: {
    title: "The letter inside the saddle", name: "A present from Queen Seraphine",
    text: `Queen Seraphine of Dravane, the strongest ruler in the land, has sent you a beautiful black saddle. Your groom found a letter sewn into the lining. It's from the man who made it. He is called Ralf Oakes, and comes from Candle Ford, one of your villages.\nSoldiers of Dravane took him when he was twelve. That was twenty-four years ago. "Is my mother still alive?" he asks. "Please don't tell the Queen. She would only send me home."`,
    a: {
      act: { label: "Take the letter to his mother", hint: "If she is still alive. The Queen won't hear of it.", effects: [{ commons: 6 }, { gold: -8 }, { lords: -2 }],
        outcome: `She is alive. Her eyes are too weak to read it, so you read it to her. She holds the saddle on her knees and follows the stitches with her thumb, all the way around and back again. "He pulls the thread too tight," she says. "He always did."`,
        council: { warden: ["If she's alive, it will be the best day that she has had in twenty-four years.", "It will only break her heart. She'll have buried him in her thoughts long ago.", "She had never given him up. She had kept his bed made for twenty-four years."] },
        why: { commons: "All of Candle Ford was standing at her window.", gold: "You left something for her on the table.", lords: "You rode two days because of a saddle maker." } },
      tell: { label: "Tell the Queen about him", hint: "She can send him home. He begged you not to tell her.", effects: [{ honor: 3 }, { rel: 6, house: 'ctx' }, { commons: -3 }],
        outcome: `The Queen hadn't known. She sends him home that same day, with two horses and a pension. He stands in the lane at Candle Ford with the reins in his hand. He is the best saddle maker in the land. Nobody there owns a horse.`,
        council: { whisperer: ["She'll send him home at once. That's what he's afraid of.", "She'll keep him. You don't give away the best saddle maker in the land.", "She was ashamed of her soldiers. She sent him back, and never asked him if he wanted to go."] },
        why: { honor: "You told her what her soldiers had done to one of your people.", commons: "He had begged you not to." } },
      keep: { label: "Sew it up and say nothing", hint: "You know about him now, and you do nothing.", effects: [{ rel: 5, house: 'ctx' }, { lords: 4 }, { honor: -4 }],
        outcome: `You do it yourself, by candlelight, and you do it badly. A month later the saddle goes back to the Queen's workshop for repairs. It comes home with your stitches taken out and his put in. You feel along the lining. There is nothing in it any more.`,
        council: { chancellor: ["Nobody will ever know. Only he will, if he sees the stitches.", "Nobody will ever know. He can't expect an answer after all these years.", "The saddle went back to him for repairs. He knows his own stitches."] },
        why: { lords: "A fine present, and no trouble with Dravane.", honor: "He had asked you for one word.", rel: "You thanked the Queen for it, and asked her nothing." } },
    } },
  hollin: {
    title: "The mouse in the hood", name: "A messenger from the forest",
    text: `Thane Rowan, lord of the forest people, has sent you a cloak. It weighs nothing, and no rain gets through it. But a mouse is sitting in the hood, on her nest. The messenger goes white. To his people every animal under your roof is a guest.\nHe kneels down and counts her young. There were eight when he left home. Now there are seven. One must be lost in your stable, and the Thane will ask about it.`,
    a: {
      act: { label: "Search for the lost one", hint: "Your whole household, with candles, for one mouse.", effects: [{ rel: 9, house: 'ctx' }, { commons: 3 }, { lords: -5 }],
        outcome: `It takes until midnight. Thirty people crawl through the stable on their hands and knees. Lord Denholm is one of them, although he had only come about his taxes. He is the one who finds it. He won't let anybody else carry it in.`,
        council: { warden: ["If we find it, the Thane will never forget it. Your lords will think that we've gone mad.", "It will be dead by now. Nobody finds a mouse in a stable at night.", "The straw had kept it warm. And there were thirty people, with thirty candles."] },
        why: { commons: "The {ruler} was down there in the straw with the stable boys.", lords: "Lord Denholm has told them about it himself. He's proud of it." } },
      tell: { label: "Send the cloak and the nest home", hint: "Eighty miles, at a walk. You lose a fine cloak.", effects: [{ rel: 13, house: 'ctx' }, { gold: -14, scale: true }],
        outcome: `The cloak travels home on a cushion, as slowly as a funeral. The Thane comes down the road to meet it. "Seven," he says. He thinks of the long way, and doesn't ask about the eighth. Then he thanks the horse for going so slowly.`,
        council: { whisperer: ["To us it's madness. To the forest people it will mean more than gold.", "He'll be insulted. You don't send a present back.", "He would have done the same. He had never met another ruler who would."] } },
      keep: { label: "Call the cat", hint: "It's a wonderful cloak, and they're mice.", effects: [{ rel: -12, house: 'ctx' }, { grain: 8 }, { lords: 4 }],
        outcome: `It is a wonderful cloak. You wear it for months and never get wet. When the messenger comes again, about some timber, he talks to you for an hour. He doesn't look you in the face once. He is looking at the hood.`,
        council: { chancellor: ["They won't say a word about it. They'll never forget it.", "They have a whole forest full of mice. They won't miss eight of them.", "To them it wasn't eight mice. It was a guest, and her family."] },
        why: { rel: "The Thane knows what happened to his guest.", grain: "The cat went on to the barn.", lords: "They would have called the cat much earlier." } },
    } },
  lanternford: {
    title: "The message in the flag", name: "A present from Lanternford",
    text: `Lanternford, the free city, has sent you a flag as big as a barn door, with your arms on it in silk. You unrolled it at dinner, and everybody clapped. Only later did you look at it closely.\nSomebody has sewn a message into the edge, in red thread, in very small letters: "Sixty women. A penny a day. One room, no window. Hang it high." The city's envoy is still sitting at your table. He hasn't seen it.`,
    a: {
      act: { label: "Hang it high, as they ask", hint: "With the message in front, where everybody can see it.", effects: [{ commons: 7 }, { rel: -7, house: 'ctx' }],
        outcome: `The envoy has sharp eyes, and is proud of them. He reads it aloud to the whole table, right to the end, before he hears what he is saying. By summer that room has a window. The city has sent you the bill for it.`,
        council: { warden: ["Somebody will read it out. The city will be ashamed, and blame us for it.", "Nobody will notice it up there. The letters are far too small.", "The envoy can read the name of a ship from ten miles away, and likes to show it."] },
        why: { commons: "Everybody at the lower tables works for a penny a day too." } },
      tell: { label: "Write to Speaker Tarn", hint: "She leads the city. Perhaps she doesn't know about it.", effects: [{ rel: 5, house: 'ctx' }, { honor: 3 }, { commons: -2 }],
        outcome: `Speaker Tarn is horrified. She has a committee looking into it that same night. In the autumn they send you their report, two thick books, beautifully sewn. On the last page are the names of the sixty women. They did the sewing.`,
        council: { whisperer: ["She'll want to help. In that city it will take them a year, and a lot of paper.", "She'll have that room closed by tomorrow morning.", "In Lanternford you can't even open a window without a vote."] },
        why: { honor: "You wrote to her the same night.", rel: "You didn't shame the city in front of everybody.", commons: "Sixty women are still sitting in that room." } },
      keep: { label: "Order a hundred more", hint: "They cost next to nothing. Pilgrims will pay double.", effects: [{ gold: 40, scale: true }, { rel: 5, house: 'ctx' }, { honor: -6 }, { commons: -3 }], sure: ['gold'],
        outcome: `They are beautiful, and they sell for twice the price. You look along the edges. There is a message in every one of them again, in the same red thread. This time it's your name, and under it, what you paid.`,
        council: { chancellor: ["We'll make good money. I wouldn't look too closely at the edges.", "We'll make good money, and those sixty women will have work all winter.", "They had plenty of work. What they had asked for was a window."] },
        why: { honor: "You had read the message, and you ordered a hundred.", commons: "Somebody read one of them aloud in the market.", rel: "A hundred flags is a big order for the city." } },
    } },
});

// ---------------------------------------------------------------------------------------- a neighbour is being eaten
const enemy = (S, h) => (((S.houses || {})[h] || {}).wars || []).filter(x => HOUSE[x] && status(S, x))[0] || null;
const FOE = { varkald: 'the Baron of Varkald, your neighbour,', merrow: 'Lady Ysolde, who owns the bank,', dravane: 'Dravane, the strongest kingdom in the land,', hollin: 'the forest people', sarn: 'the holy city of Sarn', lanternford: 'the free city of Lanternford', stonekin: 'the Stonekin, the miners in the mountains,', fens: 'Cutter Maud, the robber queen,' };
const troops = c => 'Soldiers of ' + (FOE[(c || {}).foe] || FOE.dravane);
const angers = n => Object.keys(HOUSE).map(x => ({ rel: n, house: x, if: (S, c) => c.foe === x }));
voices({
  id: 'house_plea', act: [1, 2, 3], bounds: [4, 30], scene: 'burning', weight: 4, more: (S, h) => ({ foe: enemy(S, h) }),
  options: [
    { id: 'men', effects: [{ manpower: -2 }, { rel: 18, house: 'ctx' }, { lords: 3 }].concat(angers(-12)), advocate: 'marshal' },
    { id: 'goods', effects: [{ rel: 9, house: 'ctx' }], advocate: 'warden' },
    { id: 'watch', effects: [{ rel: -9, house: 'ctx' }].concat(angers(5)), advocate: 'chancellor' },
  ],
}, (S, h) => calm(S, h) && !!enemy(S, h), {
  varkald: {
    title: "The Baron has stopped singing", when: baron, name: "Baron Ulric, your neighbour",
    text: (S, c) => `Baron Ulric of Varkald, your neighbour, has come up your back stairs with his arm in a sling. ${troops(c)} have burned three of his villages this year. "It's not that I'm losing," he says. "It's that they're winning so much."\nHe isn't asking for anything, he says. He was only passing. But he has been here for an hour, and he hasn't sung a note. He can't look at you.`,
    a: {
      men: { label: "Lend him soldiers", hint: "You save your neighbour. His enemy becomes yours.",
        outcome: `The Baron counts your soldiers as they cross his bridge. When the last one is over, he opens his mouth to say what that costs. Then he shuts it again. He stands there and holds on to the rail, while your men march into his country for nothing.`,
        council: { marshal: ["He'll never forget it. Neither will the people he is fighting.", "It's his war. Nobody will blame us for lending him a few men.", "The enemy had seen whose flag came over that bridge."] },
        why: { lords: "They would sooner fight on his land than on their own.", foe: "Your soldiers are standing in their way." } },
      goods: { label: "Send him grain", hint: "Thirty wagons for his men, and a goose for himself. No soldiers.", effects: [{ grain: -16, scale: true }],
        outcome: `The grain is gone within a week. The goose is still alive, the Baron writes. He couldn't do it. It walks around the camp with him, and his soldiers salute it. When all this is over he means to send it back to you, with a medal.`,
        council: { warden: ["His men are hungry. It won't win the war for him, but he won't forget it.", "He'll sell it to pay for the war. His men will never see a loaf of it.", "He had fed his men before himself. He didn't even eat the goose."] } },
      watch: { label: "Do nothing, and watch", hint: "Both of them want your road. Let them wear each other out.", effects: [{ gold: 26, scale: true }, { honor: -4 }],
        outcome: `The Baron isn't angry. He would have done the same, he says, and he means it kindly. At night you can see the fires all along his side of the hills. When the wind is right you can hear him. He is singing again. You don't know this song.`,
        council: { chancellor: ["It costs us nothing today. He'll be polite about it, and he'll remember it.", "In a year one of them will be finished, and the other one will thank us.", "There was nothing that they could thank us for. We had only watched."] },
        why: { gold: "His merchants bring their money over the border, to you.", honor: "He had come up your back stairs to ask, and couldn't.", foe: "You have let them get on with it." } },
    } },
  hollin: {
    title: "The boy who ran eighty miles", name: "A letter written on bark",
    text: (S, c) => `A boy of ten has run eighty miles with a letter from Thane Rowan, lord of the forest people. It's written on bark: "They have come with axes. We are fewer." ${troops(c)} are in the forest, eight hundred of them.\nThe boy has been told not to ask you for anything. He was told that you would want to think. He only needs to know, please, how long that will take.`,
    a: {
      men: { label: "Send soldiers with him now", hint: "They have never fought in a forest. His enemy becomes yours.",
        outcome: `After two days in there your men have stopped talking. They never see a battle. They only see strangers with axes, running the other way. When they come home, they stand in your yard with their heads back. There's so much sky, they say.`,
        council: { marshal: ["If they do as the forest people tell them, they'll win. We'll have one enemy more.", "They'll be lost within a day. You can't march in a forest.", "They didn't have to find the way. The boy went in front."] },
        why: { lords: "The Thane owes you something now, and he has a lot of timber.", foe: "Your soldiers are standing in their way." } },
      goods: { label: "Send a cart full of arrows", hint: "The forest people can shoot. You lose no men.", effects: [{ mat: -18, scale: true }],
        outcome: `Six thousand arrows go into the forest. Months later there is a cart at your gate with two thousand of them on it, cleaned, and tied in bundles. They weren't needed, says the letter. Some of them have been given better feathers.`,
        council: { warden: ["They'll use them well. And they'll count them.", "They'll take them and say nothing. We'll never see one of them again.", "The forest people don't keep what they haven't used."] } },
      watch: { label: "Say that you need time", hint: "You have your own walls to pay for. He has to run back.", effects: [{ honor: -5 }, { grain: 8, scale: true }],
        outcome: `The boy says "All right". He drinks some water and tightens his belt. The land is flat toward the south. From your window you can see him for a whole hour, and he runs all the way.`,
        council: { chancellor: ["We'll keep our men. They'll know what it means when somebody needs time.", "The Thane will understand. He takes a year to answer a question himself.", "The Thane takes his time over a question. This was eight hundred men with axes."] },
        why: { honor: "He had run eighty miles to ask you.", grain: "You feed nobody but your own people.", foe: "You have let them get on with it." } },
    } },
  lanternford: {
    title: "The council under the table", name: "A letter from Speaker Tarn",
    text: (S, c) => `Lanternford, the free city, is under attack. ${troops(c)} have taken the west gate. Speaker Tarn, who leads the city, is writing to you from under the council table, because the ceiling is coming down.\n"Motion to surrender: lost," she writes. "Motion to win: carried. We have no plan." She would like to borrow an army. If you can't spare one, she would like to have it in writing that she asked.`,
    a: {
      men: { label: "Lend her your soldiers", hint: "You may save the city. Its enemy becomes yours.",
        outcome: `They get in at night, by the river. Every man is given a ticket for a bed and another one for the wall. {marshal}, your marshal, has never seen a siege that was so well organized. When it's over, they vote on whether they have won. It's close.`,
        council: { marshal: ["Bakers are holding that wall. With our men they'll manage. We'll have one enemy more.", "We're too late. That city will fall before we get there.", "They had voted not to surrender. So they held on until our men were there."] },
        why: { lords: "If that city falls, your towns are next.", foe: "Your soldiers are standing in their way." } },
      goods: { label: "Send bread and bandages", hint: "In two boats, at night, under fishing nets.", effects: [{ grain: -14, scale: true }],
        outcome: `The city sends you a receipt for every loaf. There is also a letter from a master baker. He would never have made bread like that, he writes, but his little girls ate it. He has sent you a proper recipe, for afterwards.`,
        council: { warden: ["It will keep them on their feet. They'll thank us for every single loaf.", "The boats will be caught. Nobody gets into that city now.", "No soldier wants to put his hand under a pile of old fishing nets."] } },
      watch: { label: "Put it in writing that she asked", hint: "You send nothing else.", effects: [{ honor: -4 }, { gold: 24, scale: true }],
        outcome: `The city survives, without you. From then on, whenever you write to Lanternford, about cheese or about a road, a clerk stands up first and reads aloud that they asked you for help. Then he reads your letter. Then they go on to the next thing.`,
        council: { chancellor: ["We keep our army. That city will never let us forget it.", "They'll have forgotten it by next year. They vote on a hundred things a week.", "In Lanternford everything is written down, and somebody always reads it out."] },
        why: { honor: "She had written to you from under a table.", gold: "Many of their merchants have moved to your capital.", foe: "You have let them get on with it." } },
    } },
  fens: {
    title: "Maud comes by the front door", name: "Cutter Maud, the robber queen",
    text: (S, c) => `A whole village is tied up on your river this morning, in boats, with babies and washing lines. ${troops(c)} are burning the marsh where the robbers live. Their queen, Cutter Maud, has come to your castle, for the first time in her life by the front door.\nShe puts six silver spoons on your table. "I'm not asking for anything, love," says Maud. "That's all of yours that I could find."`,
    a: {
      men: { label: "Send soldiers back with them", hint: "To fight in the mud, at night. Their enemy becomes yours.",
        outcome: `Your men lie in the mud beside hers until the sun comes up. Then the enemy marches in, in good order, along the posts that mark the safe path. Maud has moved the posts. "It's like any other night," she says. "There are just more of us."`,
        council: { marshal: ["They know every inch of that mud. If we do as we're told, we'll win.", "Robbers run away. Our men will be left there alone in the mud.", "It was their home. There was nowhere left for them to run to."] },
        why: { lords: "They would sooner have Maud on that river than an army.", foe: "Your soldiers are standing in their way." } },
      goods: { label: "Let them stay on your river", hint: "You feed them. Your town will have to lock its doors.", effects: [{ grain: -14, scale: true }, { commons: -3 }],
        outcome: `They stay until the reeds have grown again. Things disappear in the town, and other things turn up. Your river gate has squeaked for as long as you can remember. One night somebody oils it. When the robbers leave, they take the gate with them.`,
        council: { warden: ["They'll be grateful. And things will go missing.", "They'll behave. Nobody steals from the house that took him in.", "They have stolen all their lives. Nobody stops that for a bowl of soup."] },
        why: { commons: "Half the town's washing is gone." } },
      watch: { label: "Send them away", hint: "There are babies in those boats.", effects: [{ honor: -5 }, { lords: 5 }],
        outcome: `Maud nods. She leaves the spoons where they are. After dark the boats go down the river past the town, with their lights out, so that nobody is disturbed. In the morning you have everything counted. They haven't taken a thing.`,
        council: { chancellor: ["They'll go. And they'll never come to your front door again.", "They'll rob the whole town on their way out.", "Maud was too proud to take anything from somebody who had sent her away."] },
        why: { honor: "She had brought back your spoons.", lords: "They had begun to lock up their horses.", foe: "You have let them get on with it." } },
    } },
});

// ---------------------------------------------------------------------------------------- the last night
wall({ who: 'Osgar Varkald', when: S => !!flag(S, 'osgar_stays'), text: "Osgar, the Baron's son who builds bridges, is under your gate bridge. It will hold, he says. He has jumped on it." });
wall({ who: 'Lord Orme', when: S => ['fine', 'wife'].indexOf(chose(S, 'orme_green')) >= 0, text: "Lord Orme, who once cut down sixty oaks, has come out of the forest with leaves in his beard, to help you." });
wall({ who: 'Rufus Oat', when: S => chose(S, 'lantern_air') === 'brick', text: "Rufus Oat, who became a free man by standing on a brick, has brought the brick. He is standing on it." });
wall({ who: 'Rufus Oat, counting', when: S => chose(S, 'lantern_air') === 'back', text: "Rufus, the farmhand whom you gave back to Lord Garrick, is counting his days under his breath. He is at three hundred." });
wall({ who: 'Rhoda Rook', when: S => chose(S, 'one_farm') === 'once', text: "Rhoda Rook, the girl who can walk again, carries water along the wall all night. She doesn't speak to you." });
wall({ who: 'Ottilie Reave', when: S => chose(S, 'vote_lost') === 'thank', text: "Ottilie Reave, who once voted wrong by mistake, is here. They asked who would hold the north side. She raised her hand." });
