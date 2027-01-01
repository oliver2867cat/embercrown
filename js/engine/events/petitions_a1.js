// Court petitions, first pack: invented names begin with A, B or C.
// The cards down to the line of dashes are the models for every other petition: no two at the same temperature, a price on every
// answer, people who want something, and a consequence that is not the one you would have guessed.
import { decision, wall } from '../events.js';
import { chose, emberSpent, flag, home, owns, revealed, winter } from '../data/storylib.js';

const has = (S, p) => owns(S, p);

// ---------------------------------------------------------------------------------------- the rope
decision({
  id: 'rope_broke', kind: 'petition', act: [1, 2], title: 'The rope broke', scene: 'market', speaker: 'petitioner', speakerName: 'Colm Arkle, a murderer',
  when: S => S.t >= 1,
  text: `You are at a hanging, and the rope has just broken. The man on the scaffold is Colm Arkle, who murdered a carter to steal his horse. He fell, and he is alive. Six hundred people are cheering. They say that the holy fire has saved him.\nThe law says that he must hang again. The carter's widow is standing in the front row, and she is looking at you.`,
  options: [
    { id: 'again', label: 'Hang him again', hint: 'That is the law. Six hundred people have just cheered for him.',
      effects: [{ lords: 6,
      why: 'For a moment it had looked as if a crowd could overrule a court.' }, { dread: 5 }, { commons: -7 }],
      outcome: `His legs won't hold him any more, so the hangman carries him up the steps in his arms. The new rope is as thick as your wrist, and it holds. The people who were cheering go home without a word. The carter's widow stays until the end.`,
      advocate: 'marshal', council: { marshal: ["The law will be respected. That crowd will hate you for it, at least for a while.", "They cheer for anything. Once he is dead, they'll have forgotten him by supper.", "They weren't cheering for Arkle. They believed that they had seen a miracle, and you hanged it."] } },
    { id: 'free', label: 'Let him go free', hint: 'The crowd wants it. The widow of the man he killed is watching.',
      effects: [{ commons: 7 }, { keepers: 3, why: 'The priests can use a miracle.' }, { lords: -5,
      why: 'A murderer walks free, and the law looks like a joke.' }], hidden: [{ later: 'rope_charm', in: 5 }],
      outcome: `They carry Arkle around the square on their shoulders, singing. The carter's widow walks behind them and shouts out what he did, but the song is louder. By evening somebody is selling pieces of the rope as lucky charms.`,
      advocate: 'warden', council: { warden: ["People will say that the fire was merciful, and so were you. The law will suffer for it.", "The widow will forgive him in time. Everyone will see that mercy is stronger than a rope.", "The widow had to hear six hundred people sing for the man who cut her husband's throat."],
      whisperer: ["He'll start to believe that he was chosen. Others will believe it too, and that could be dangerous.", "In a week nobody will remember his name.", "Six hundred people saw it happen, and Arkle never let them forget it. He went into business.", 'rope_charm'] } },
    { id: 'levy', label: 'Put him in the army', hint: 'Soldiers like to fight next to a lucky man.',
      effects: [{ manpower: 2 }, { commons: 3,
      why: 'The crowd got its miracle. It even has a uniform now.' }, { honor: -3, why: 'You gave a murderer a uniform.' }], hidden: [{ later: 'rope_luck', in: 5 }],
      outcome: `The men draw lots for the bed next to his. Before every drill they touch his neck for luck. The sergeant explains to them that Arkle cut a man's throat for a horse. "Yes," they say, "but the rope broke."`,
      council: { marshal: ["Men will join just to be near him. Decent people will ask why a murderer wears our uniform.", "No soldier will want to share a room with a murderer. He'll be alone at every meal.", "Soldiers are more afraid of bad luck than of murderers, and nobody had ever seen better luck than his."] } },
  ],
});
decision({
  id: 'rope_charm', kind: 'chain', small: true, title: 'The murderer\'s lucky rope', scene: 'cell', speaker: 'petitioner', speakerName: 'Bart, a boy of seventeen',
  text: `Last year you let the murderer Colm Arkle go, because his rope broke at the hanging. Since then he has been selling pieces of it as charms against hanging.\nNow a boy of seventeen, Bart, has killed a carter for his horse, exactly as Arkle did. He isn't afraid of the gallows at all. He wears a piece of Arkle's rope around his neck, and he is sure that it will save him too.`,
  options: [
    { id: 'hang', label: 'Hang him', hint: 'This rope won\'t break. He doesn\'t know that yet.',
      effects: [{ dread: 5 }, { lords: 4,
      why: 'Two carters are dead. They want the roads to be safe.' }, { commons: -5,
      why: 'They had to watch a boy find out that he had been cheated.' }],
      outcome: `Bart runs up the steps and waves to a girl in the crowd. He is still smiling with the rope around his neck. Then he looks at the hangman's face, and you see that he isn't sure any more. The rope holds. That evening the hangman asks for other work.`,
      council: { marshal: ["The roads will be safer. But nobody will enjoy watching it.", "It will cure them all of that nonsense, and they'll thank you for it.", "Nobody thought about the nonsense. They thought about his face when he stopped smiling."] } },
    { id: 'arkle', label: 'Make Arkle tell him the truth', hint: 'In the square, out loud. Bart will live, and work in the quarry.',
      effects: [{ honor: 4 }, { keepers: -4,
      why: 'The priests had been preaching about the miracle of the rope.' }, { commons: -2,
      why: 'Hundreds of them had paid for a piece of it.' }],
      outcome: `Arkle has to stand on the scaffold and say it loudly: "The rope was rotten. That's all it was." Bart listens. Then he takes his charm off, and his hands begin to shake. He gets twenty years in the quarry. At night he asks for a light.`,
      council: { whisperer: ["Everyone who bought a piece of rope will feel like a fool, and the priests most of all.", "People will laugh at Arkle, and that will be the end of it.", "The priests had preached about his miracle all year. Now people were laughing at them."] } },
    { id: 'keep', label: 'Lock him up and say nothing', hint: 'He lives, and he goes on believing in the rope.',
      effects: [{ commons: 3,
      why: 'Few people wanted to see a boy of seventeen hang.' }, { lords: -5,
      why: 'They ask what a man has to do in this kingdom to be hanged.' }],
      outcome: `Bart tells every new prisoner about his piece of rope, and lets them touch it. "They've never dared to hang me," he says. The widow of the carter whom he killed has moved in with the widow of Arkle's victim. Neither of them could pay the rent alone.`,
      council: { chancellor: ["Plain people will be relieved. The lords will say that murder has become cheap.", "Out of sight, out of mind. In a month nobody will ask what became of him.", "Every lord has carters on the road. Two had been killed for a horse, and both murderers were alive."] } },
  ],
});
decision({
  id: 'rope_luck', kind: 'chain', small: true, title: 'The soldier who can\'t die', scene: 'camp', speaker: 'marshal',
  text: `You put the murderer Colm Arkle in your army, because the rope broke when he was hanged. His company hasn't lost a man since. The soldiers touch his neck for luck, and every captain wants to have him.\nNow Arkle wants a paper from you which says that he never killed anybody. The widow of the carter he murdered has heard of it. She has walked to the capital to listen when you read it out.`,
  options: [
    { id: 'sign', label: 'Sign his paper', hint: 'It is a lie, and the widow will hear you read it.',
      effects: [{ manpower: 3,
      why: 'Men join to fight next to the luckiest man in the land.' }, { honor: -6,
      why: 'You lied, and the widow was standing there.' }],
      outcome: `You read it out in the yard: Colm Arkle never killed anybody. His company cheers. The widow asks you to read it again, more slowly. Then she walks up to Arkle, as if to touch his neck for luck, and it takes three men to pull her off.`,
      council: { marshal: ["His company will follow you anywhere after this. Everyone else will know that you lied.", "It's only a piece of paper for a soldier. Nobody outside the camp will ever hear of it.", "The widow went home on foot, through every village, and told them all what she had heard."] } },
    { id: 'read', label: 'Read out what he really did', hint: 'All of it, in front of his whole company.',
      effects: [{ honor: 6 }, { manpower: -2 }],
      outcome: `You read out everything: the road, the horse, the knife, and the name of the carter, which was Alban. The widow nods at every word. Arkle's company still stands next to him, because it has to. But nobody touches his neck, and that night a dozen men leave.`,
      advocate: 'whisperer', council: { marshal: ["We'll lose the men who only came for the luck. The others will respect you for it.", "They know that he is a murderer. It won't change anything between soldiers.", "They had known that he killed somebody. They hadn't known that it was Alban, who had a wife."] },
      advice: { whisperer: "He tells it differently every time, {grace}. Let people hear it once as it really was." } },
    { id: 'round', label: 'Lend him to every company', hint: 'One month each, and he gets no paper.',
      effects: [{ lords: 4,
      why: 'Their sons are officers, and each of them got his month of luck.' }, { honor: -2,
      why: 'A murderer goes from camp to camp in your uniform.' }],
      outcome: `Every company has the lucky man for a month. At Lastlight, your fort in the north, a tile slides off the roof and kills the soldier next to him. By that evening they all say that they never liked the look of him.`,
      council: { marshal: ["The officers will be pleased. But luck runs out, and then they won't want him any more.", "Every company in the army will fight better, once he has been with them.", "He had never been lucky. One rope had been rotten, once."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the man who buys taxes
decision({
  id: 'tax_farmer', kind: 'petition', act: [1, 2], title: 'Taxes for sale', scene: 'council', speaker: 'petitioner', speakerName: 'Crispin Bale, a rich man',
  when: S => S.t >= 2 && has(S, 'harrowdale'), setup: () => ({ p: 'harrowdale' }),
  text: `Crispin Bale is a rich man with a simple offer. He will pay you next year's taxes today, in gold. In return he may collect them from the people himself, and keep whatever he can squeeze out of them.\nHe has brought the man who does the collecting. His name is Basil, and he has to duck to get through your door. "Everyone has something," says Basil. "You only have to look."`,
  options: [
    { id: 'sell', label: 'Sell him next year\'s taxes', hint: 'You get the gold today. Basil gets the people for a year.', agenda: 'merrow',
      effects: [{ gold: 110, scale: true, sure: true }, { commons: -5,
      why: 'People have heard that they were sold, and to whom.' }], hidden: [{ later: 'tax_pots', in: 2 }],
      outcome: `Six men carry the chest of gold up your stairs. Bale asks for a receipt. Then he asks for one more thing: a list of all the families that have small children. "They pay the fastest," he says.`,
      council: { chancellor: ["We'll have the gold today. The people will curse us for a year.", "It's the same tax that they pay every year. They won't care who knocks at the door.", "It wasn't the same tax. Bale had to get his gold back first, and then make a profit."] } },
    { id: 'part', label: 'Sell him only {p}', hint: 'Less gold. Only your farming valley has to live with Basil.',
      effects: [{ gold: 45, scale: true, sure: true }, { unrest: 12, p: 'ctx' }], hidden: [{ later: 'tax_pots', in: 2 }],
      outcome: `Bale is disappointed, but Basil is delighted. He grew up in that valley. He knows who hides a cow in the woods, and who owns a silver spoon, and who used to throw stones at him when he was a fat little boy.`,
      council: { marshal: ["They'll be furious in {p}. I may have to send soldiers there before the year is over.", "It's only one valley. They'll grumble, and they'll pay.", "Basil came from {p}. He had old scores there, and he began with those."] } },
    { id: 'no', label: 'Throw them both out', hint: 'No gold. You will collect your taxes yourself, as always.',
      effects: [{ commons: 4 }, { lords: -3 }],
      outcome: `Bale bows and takes his gold home again. By evening the whole capital knows what he offered and what you said, and strangers send wine up to the castle. Lord Cade doesn't speak to you at dinner. Bale had promised him a share.`,
      advocate: 'chancellor', council: { chancellor: ["The people will be glad when they hear of it. Some lords had hoped to earn from this.", "Nobody will ever know how close they came to it, so nobody will thank us.", "Basil was so angry that he told the story himself, in every inn between here and the gate."] } },
  ],
});
decision({
  id: 'tax_pots', kind: 'chain', small: true, title: 'The man who takes their pots', scene: 'kitchen', speaker: 'petitioner', speakerName: 'Clemence, a mother of four',
  text: (S, c) => `Crispin Bale bought the right to collect your taxes` + (c.k === 'part' ? ` in {p}, your farming valley` : ``) + `. When a family can't pay, his man Basil takes its cooking pot. He has three hundred pots in a barn now, all with labels.\nClemence lives in {p}` + (c.k === 'part' ? `` : `, your farming valley`) + `. Her street has one pot left for all its families, and her turn is at two in the morning. She walked here ` + (winter(S) ? `through the snow ` : ``) + `with the ladle in her hand. "What are we supposed to cook in?"`,
  options: [
    { id: 'back', label: 'Buy the contract back', hint: 'Bale will want a profit. The pots go home.',
      effects: [{ gold: -130, scale: true, if: (S, c) => c.k !== 'part' }, { gold: -60, scale: true, if: (S, c) => c.k === 'part' }, { commons: 8 }],
      outcome: `Bale takes your gold, and goes. Basil has to take the pots back himself, on a cart. He doesn't need the labels, because he remembers every house. In some of the kitchens he sits down and tells the family how nice it is to see them cooking again.`,
      council: { chancellor: ["Bale will make us pay dearly for it. The people will remember that we did.", "They'll hate us as before. Nobody thanks you for giving back their own pots.", "They knew that you had paid for it. Basil complained about the price at every door."] } },
    { id: 'barn', label: 'Let his barn be robbed', hint: 'For one night, nobody guards it. You know nothing about it.',
      effects: [{ commons: 5,
      why: 'Three hundred families have their pots back.' }, { honor: -4 }, { lords: -3,
      why: 'They own barns too, and they wonder whose will be next.' }],
      outcome: `In the morning the barn is empty, and there are pots on three hundred stoves again. Basil's own house is empty too, down to the door handles. He stands in your hall, close to tears, and asks you what sort of people would take a man's things.`,
      council: { whisperer: ["The pots will be home by noon. Everybody will know who looked away.", "It will look like an ordinary robbery. Nobody will think of you.", "Robbers don't bring three hundred pots back to the right houses."] } },
    { id: 'let', label: 'Keep the bargain', hint: 'You gave Bale your word, and it is only for a year.',
      effects: [{ honor: 4 }, { commons: -8,
      why: 'They cook in buckets, and they know who sold them.' }, { unrest: 6, p: 'ctx' }],
      outcome: `Bale sends you a present to say thank you: a good copper pot, hardly used. Somebody's name is scratched into the bottom. Cook puts it on the top shelf, where she can't see it. The next day she carries it out to the shed.`,
      advocate: 'chancellor', council: { chancellor: ["Every merchant will trust our word. The families in {p} will never forgive us for it.", "They're angry now, but a year is short. Next spring it will be forgotten.", "Three hundred families couldn't cook a meal for a year. Nobody forgets that in a spring."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the penny
decision({
  id: 'whose_face', kind: 'petition', act: [1, 2], title: 'Your face on the money', scene: 'council', speaker: 'petitioner', speakerName: 'The master of the mint',
  when: S => S.t >= 1 && S.t <= 16,
  text: `The man who makes your coins wants to know whose face to put on them. Every new ruler puts their own there.\nBut your soldiers have told him that they don't want it. You are new on the throne. If somebody takes it from you, money with your face on it will be worth nothing, and they will have risked their necks for it. They would like to be paid in coins with your father's face, as before.`,
  options: [
    { id: 'father', label: 'Keep your father\'s face', hint: 'Everyone takes his money. It will look as if he still ruled.',
      effects: [{ lords: 4,
      why: 'They did well under him, and they like things to stay as they were.' }, { keepers: 2,
      why: 'The old coins show the holy fire on the back.' }, { commons: -3 }],
      outcome: `Your soldiers count their pay, and nobody complains. The old king frowns out of every purse in the kingdom. But the poor remember how he refused to use the magic fire and let them freeze. In the inns they put him face down on the table.`,
      council: { chancellor: ["Everyone will take these coins. Not everyone loved the man on them.", "Nobody quarrels with a dead king. People will be glad to see him again.", "They had cursed him for twelve years, and they didn't stop because he had died."] } },
    { id: 'you', label: 'Put your own face on them', hint: 'You mean to stay. The soldiers will have to believe it.',
      effects: [{ lords: 3,
      why: 'A ruler who expects to stay is somebody they can make plans with.' }, { dread: 3 }, { commons: -2,
      why: 'Your coin bought them only half a loaf.' }],
      outcome: `On payday your soldiers look at the new coins, and then at each other. {marshal}, your marshal, takes the first one and pockets it. Then they all do the same. The bakers in the town are harder to convince. For a month they take your penny for half its value.`,
      council: { marshal: ["The army will take it, if the officers take it first. In the market it will be slower.", "Money is money. In a week nobody will look at the face any more.", "You can order a soldier to take a coin. You can't order a baker."] } },
    { id: 'barley', label: 'Put a sheaf of barley on them', hint: 'Everyone needs bread, whoever sits on the throne.',
      effects: [{ commons: 5 }, { lords: -4 }],
      outcome: `People call the new coins loaves. "Six loaves for a hat!" they shout in the market, and everybody takes them, even your soldiers. Lord Farrant, one of your richest lords, sends his back. He would like to know when the crown became a bakery.`,
      council: { chancellor: ["The people will like it. The lords will say that it makes the crown look poor.", "It will please everybody. Who could be offended by barley?", "On a coin, a lord wants to see who rules. This one seemed to say that nobody does."] } },
  ],
});
decision({
  id: 'penny_kept', kind: 'petition', act: [2, 3], title: 'Your father\'s coins are vanishing', scene: 'kitchen', speaker: 'petitioner', speakerName: 'The master of the mint', weight: 4,
  when: S => chose(S, 'whose_face') === 'father' && revealed(S) && !!(flag(S, 'told_realm') || flag(S, 'told_late')),
  text: `The coins with your father's face are vanishing. A thousand new ones are made every week, and they never come back. So your guards knocked on some doors, and there they were.\nFor years people called your father weak, because he never used the magic fire. Then you told them why: every miracle had killed somebody. Now they keep his coin above the stove, like a holy picture. But without coins, nobody can buy or sell.`,
  options: [
    { id: 'more', label: 'Make as many as they want', hint: 'Each coin costs more to make than you can buy with it.',
      effects: [{ gold: -30, scale: true }, { commons: 7 }],
      outcome: `Most families want one for each of their children. For twelve years these people cursed your father, and he never told them why he did it. Now he stands on the shelf between the clock and the jug, and the children say good night to him.`,
      council: { chancellor: ["It will cost us a great deal of silver, and they'll love you for it.", "When every house has one, they'll stop. That will take a month at most.", "They give them to their children. And there is always another child."] } },
    { id: 'lamp', label: 'Put his lamp on the back', hint: 'The one that he had lit in the window every winter night.',
      effects: [{ gold: -12, scale: true }, { commons: 4 }, { keepers: -3,
      why: 'The sign of the holy fire used to be on that side.' }],
      outcome: `The new coin shows a window with a lamp in it, and people know it at once. They spend it, because they can have the real thing. Soon a lamp burns in a window in your poorest street. A week later you count forty of them from the castle wall.`,
      council: { whisperer: ["People will understand it at once. The priests will ask what has become of their fire.", "It's a lamp. Nobody will know what it is supposed to mean.", "The whole capital had seen that lamp burning in the north window, every winter for twelve years."] } },
    { id: 'call', label: 'Take all the coins back', hint: 'They get other money for them. The shelves will be empty.',
      effects: [{ gold: 40, scale: true, sure: true }, { commons: -7 }],
      outcome: `Your guards go from house to house, and the people hand him over at the door. In the village of Reedwick an old woman asks for a receipt. The guard writes her one: "One king, returned." Now that stands on her shelf.`,
      advocate: 'chancellor', council: { chancellor: ["We'll get a lot of silver back. We'll also see a lot of doors slammed.", "They'll get another penny for it. Nobody loses anything.", "The other penny was worth just as much. But it wasn't him."] } },
  ],
});

// ---------------------------------------------------------------------------------------- the painter
decision({
  id: 'honest_portrait', kind: 'petition', act: [1, 2], title: 'The painter who can\'t lie', scene: 'hall', speaker: 'petitioner', speakerName: 'Caspar Crane, a painter',
  when: S => S.t >= 4 && S.t <= 24,
  text: S => `Caspar Crane has painted your royal portrait. It is meant for the great hall, where every lord and every foreign envoy will see it. Crane is famous because he paints only what he sees.\nNow he pulls off the sheet. ` + (S.dread >= 40 ? `In the picture you sit on your throne with a hard face, and everyone around you is looking at the floor. They are afraid of you.`
    : S.estates.commons >= 65 ? `In the picture you are listening to an old woman, with your head bent down to her. You look kind, and very easy to fool.`
      : emberSpent(S) >= 8 ? `In the picture you look splendid. But behind your chair he has painted {warden}, who tends your magic fire, and who looks half dead.`
        : `In the picture you sit on a throne that is too big for you. You look about fifteen, and frightened.`) + ` "I can paint you another one," says Crane. "But it won't be true."`,
  options: [
    { id: 'hang', label: 'Hang it in the great hall', hint: 'Every visitor will see what you are really like.',
      effects: [{ honor: 4 }, { commons: 3 }, { lords: -4 }], hidden: [{ later: 'second_sitting', in: 11 }],
      outcome: `People stop in front of the picture on their way in, and then they look at you, to compare. An old farmer tells the picture all his troubles by mistake, and goes home satisfied. Lord Denholm asks you, very politely, if it couldn't hang somewhere darker.`,
      council: { whisperer: ["Ordinary people will trust you more for it. Your lords will be embarrassed.", "People will laugh at it, and then they'll laugh at you.", "They had never seen a ruler who didn't mind being seen."] } },
    { id: 'kinder', label: 'Pay him for a better one', hint: 'A strong chin and a fine horse. None of it is true.',
      effects: [{ gold: -18, scale: true }, { lords: 4,
      why: 'It looks just like the portraits that they have at home.' }, { honor: -2 }],
      outcome: `In the new picture you have a firmer chin, and you sit on a magnificent white horse. You don't own a horse like that. Everyone who sees the painting says the same thing: "What a horse!"`,
      council: { chancellor: ["The lords will like it. I don't think that anyone will believe it.", "Every envoy will go home and tell his master how strong you look.", "The envoys had met you an hour before. They went home and talked about the horse."] } },
    { id: 'away', label: S => (home(S) ? 'Give it to your sister Liora' : 'Put it in the attic'), hint: S => (home(S) ? 'She looks after a house for the poor. Its walls are bare.' : 'Next to the portrait of your father. Nobody will see it there.'),
      effects: [{ commons: 2, if: home }, { honor: -1, if: S => !home(S) }], hidden: [{ inc: 'bond', if: home }],
      outcome: S => (home(S) ? `Liora hangs it at the end of the long table in her house for the poor. The old men say good morning to it. One of them asks her if you really look like that. "On a good day," she says.`
      : `There is hardly any room left in the attic. The servants have to lean the two portraits against each other, face to face. So now your father and you look at each other, up there in the dark.`),
      council: S => (home(S) ? { liora: ["The old men will love it. Nobody important will ever see it."] } : { whisperer: ["Nobody will ever ask about it. Crane will be a little hurt."] }) },
  ],
});
decision({
  id: 'second_sitting', kind: 'chain', small: true, title: 'What the crown did to you', scene: 'hall', speaker: 'petitioner', speakerName: 'Caspar Crane, a painter',
  text: S => `Almost three years ago Caspar Crane painted you exactly as you were, and you hung the picture in your great hall. Now he has painted you again, and he has put the new portrait next to the old one.\n` + (revealed(S) ? `In the new one your hands are pulled up inside your sleeves, and you are leaning away from the stove. "You did that every time somebody put wood on it," he says.`
    : S.dread >= 40 ? `In the new one you are alone in a very big room. "There used to be people near you," he says. "I kept waiting for somebody to come in."`
      : `In the new one you look ten years older, and you stare straight out of the picture. "I had to keep stopping," he says. "I always thought that you were about to give me an order."`),
  options: [
    { id: 'both', label: 'Hang them side by side', hint: 'Everyone will see what three years as a ruler have done.',
      effects: [{ honor: 4 }, { lords: -2,
      why: 'They don\'t like visitors to see what ruling does to a person.' }],
      outcome: `Children like to stand between the two pictures and make the faces, first one and then the other. A small girl has found out how to get from the first to the second. "You stop smiling," she tells the others, "and then you bite your cheek."` },
    { id: 'new', label: 'Take the old one down', hint: 'You aren\'t that person any more.',
      effects: [{ lords: 3,
      why: 'They had always been ashamed of the old one.' }, { dread: 2 }],
      outcome: `You carry the old portrait up to the attic yourself, and lean it against the one of your father. You have never looked at his closely before. He was young when it was painted. He looks like somebody who has just heard good news.` },
  ],
});

// ---------------------------------------------------------------------------------------- the child
decision({
  id: 'childs_letter', kind: 'petition', act: [1, 2], title: 'A letter from a girl of seven', scene: 'window', speaker: 'petitioner', speakerName: 'Cissy, who is seven',
  when: S => S.t >= 2 && has(S, 'lastlight'), setup: () => ({ p: 'lastlight' }),
  text: `A letter has come from {p}, your fort in the north. The writing is an inch high: "To the crown. Are you allowed to be sad? My dad says you arent because of the job. If you are not allowed I can do it for you on Sundays. I am not busy. From Cissy."\nCissy is the daughter of a soldier. Nobody else has asked you this question since your father died. She is waiting for an answer.`,
  options: [
    { id: 'accept', label: 'Accept her offer', hint: 'She may be sad for you on Sundays, by royal order.',
      effects: [{ commons: 3,
      why: 'A soldier\'s daughter wrote to the crown, and the crown wrote back.' }, { honor: 3 }, { lords: -3,
      why: 'Some of them have been waiting for a royal appointment for ten years.' }], hidden: [{ later: 'cissys_sundays', in: 5 }],
      outcome: `You send her an official letter with the royal seal. It says that Cissy of {p} is to be sad for the crown every Sunday, until further notice. Her father walks for a day to ask if you are making fun of her. You tell him no.`,
      council: { whisperer: ["People will love this story. The lords will think that it makes you look childish.", "It will stay between you and a little girl. Who else would care?", "The girl showed the royal seal to everyone at the fort, and every soldier there writes home."] } },
    { id: 'yes', label: 'Tell her that you are sad too', hint: 'At the fort, somebody will read the letter out loud.',
      effects: [{ commons: 6,
      why: 'The soldiers told their families about it.' }, { dread: -4 }, { lords: -4,
      why: 'A ruler who weeps in the evening makes them nervous.' }],
      outcome: `You write three long answers and throw them away. The one that you send says: "Yes, I am allowed. I do it in the evenings." The captain at {p} reads it out to his men. Then he goes outside, and stands there for a while.`,
      council: { marshal: ["The whole fort will know it by supper. They'll like you more, and fear you less.", "The men will laugh. Soldiers don't respect a ruler who admits such a thing.", "Nobody laughed. There was hardly a man on that wall who didn't do the same in the evenings."] } },
    { id: 'coat', label: 'Send her a warm coat', hint: 'A kind present. It doesn\'t answer her question.',
      effects: [{ gold: -6 }, { commons: 2,
      why: 'It is cold up there, and it was a good coat.' }],
      outcome: `It is a good coat, with room to grow. A month later another letter comes, in the same big writing: "Thank you for the coat. You did not say."`,
      council: { chancellor: ["She'll be glad of it. It may not be what she wanted.", "She'll be delighted, and she will have forgotten her question.", "She already had a coat. She had asked you something, and she was still waiting."] } },
  ],
});
decision({
  id: 'cissys_sundays', kind: 'chain', small: true, title: 'Cissy has done all her Sundays', scene: 'window', speaker: 'petitioner', speakerName: 'Cissy, who is eight now',
  text: `Last year you gave Cissy, a girl at your northern fort, the job of being sad for you on Sundays. Now she has written again.\n"To the crown. I have done all the Sundays. I did an extra one when the dog died but that was mine so I have not counted it. Is it helping? My friend Ada wants to do Wednesdays. I said I have to ask you because it is a proper job."`,
  options: [
    { id: 'ada', label: 'Give Ada the Wednesdays', hint: 'Then two girls are sad for you, for a small wage.',
      effects: [{ commons: 4 }, { gold: -5 }],
      outcome: `Now two people are paid to be sad for you, and soon there are more who would like the work. An old man in the house for the poor, who lost his wife this year, asks if the Fridays are still free.`,
      advocate: 'chancellor', council: { chancellor: ["It will cost us almost nothing, and half the kingdom will want to be on the list."] } },
    { id: 'helping', label: 'Tell her that it is helping', hint: 'Only write it if you mean it.',
      effects: [{ honor: 3 }],
      outcome: `You need three tries, because the first two are jokes. Then you write: "Yes. It helps." You look at the words for a while before you fold the paper. They are true, and you hadn't known it.` },
    { id: 'release', label: 'Tell her that she can stop', hint: 'She is eight. She should have her Sundays back.',
      effects: [{ dread: 2,
      why: "People hear that you don't need anybody to be sad for you." }, { commons: 1,
      why: 'Her father was glad to have her back on Sundays.' }],
      outcome: `Her answer comes with the next cart from the north. She doesn't mind stopping, she writes. She only wants to know who will do it now.` },
  ],
});

// ---------------------------------------------------------------------------------------- the street
decision({
  id: 'all_held_knife', kind: 'petition', act: [1, 2], title: 'Sixty people confess', scene: 'market', speaker: 'marshal',
  when: S => S.t >= 3 && has(S, 'harrowdale'), setup: () => ({ p: 'harrowdale' }),
  text: `Your tax collector was stabbed to death in the main street of a village in {p}, your farming valley. It happened at noon, in front of sixty people. {marshal} has asked each of them who did it, and all sixty gave the same answer: "I did." The oldest is eighty-one. He said that he had done it twice.\nYou will never find out who held the knife. You can only punish all of them, or none.`,
  options: [
    { id: 'tenth', label: 'Hang six of the sixty', hint: 'They will have to choose the six themselves.',
      effects: [{ dread: 10 }, { lords: 7, why: 'They have tax collectors of their own.' }, { commons: -13,
      why: 'You hanged six people for what one of them did.' }], hidden: [{ later: 'knife_ploughs', in: 3 }],
      outcome: `They draw straws in the chapel. It takes less time than you had expected. The blacksmith draws a long straw, so he may live. The young woman next to him has a short one. He swaps it with hers before anybody can stop him, and hangs in her place.`,
      advocate: 'marshal', council: { marshal: ["Nobody will touch a tax collector again. They'll be afraid of you, and they'll hate you.", "Before the first rope is up, one of them will give us the real killer.", "They had all agreed that he had to die. To them it wasn't one person's crime."] } },
    { id: 'ask', label: 'Ask them what he had done', hint: 'He worked for you. You may not like the answer.',
      effects: [{ commons: 7, why: 'Nobody had ever asked them.' }, { honor: 3 }, { lords: -7,
      why: 'You listened to sixty murderers, and then you let them go home.' }], hidden: [{ later: 'knife_stone', in: 4 }],
      outcome: `They lead you from house to house. In each one there is an empty place where something used to stand. The last house is the tax collector's own, and there it all is, piled up to the roof. He had even taken a cradle. You ride home, and punish nobody.`,
      advocate: 'whisperer', council: { whisperer: ["They'll show you something that you should have known. The lords won't like it that you asked.", "They will tell you any lie to save their necks.", "They had nothing to hide. He did, and it filled a whole house."] } },
    { id: 'fine', label: 'Make the whole street pay', hint: 'Sixty people confessed, so sixty people pay a fine.',
      effects: [{ gold: 40, scale: true, sure: true }, { lords: 2, why: 'At least somebody paid for it.' }, { commons: -5,
      why: 'He had robbed them for years, and now they paid for him again.' }], hidden: [{ later: 'knife_stone', in: 4 }],
      outcome: `They stand in line to pay, with sixty small bags. {chancellor}, who looks after your money, asks the blacksmith what to write in the book. "Knife," says the blacksmith. "One sixtieth."`,
      advocate: 'chancellor', council: { chancellor: ["They'll pay, all sixty of them. They won't love you for it.", "They'll quarrel about who has to pay, and then the killer's name will come out.", "They had shared the murder. Sharing the bill was easy."] } },
  ],
});
decision({
  id: 'knife_ploughs', kind: 'chain', small: true, title: 'Six ploughs in your courtyard', scene: 'hall', speaker: 'none',
  text: `You hanged six people from one street in {p}, your farming valley, because nobody would say who had killed your tax collector. This morning their six ploughs are standing in your courtyard, cleaned and oiled.\nIn the night the families of the dead left your kingdom and went to the forest people of Hollin. They had only borrowed the ploughs, they told the guard, because you say that the land is yours. Now six farms stand empty.`,
  options: [
    { id: 'after', label: 'Send the ploughs after them', hint: 'So that they can start again over there. It is a kind of apology.',
      effects: [{ gold: -20, scale: true }, { honor: 5 }, { rel: 5, house: 'hollin' }],
      outcome: `A week later the carts come back, with the ploughs still on them. The families wouldn't touch them. But Thane Rowan, the lord of the forest people, has sent a letter with them. It is one line long: "They saw that you tried."`,
      council: { whisperer: ["They won't take anything from you. But the forest people will notice that you tried.", "They need ploughs over there. In a year they'll be thinking about coming home.", "You had hanged their husbands and their sons. They didn't want a plough from you."] } },
    { id: 'give', label: 'Give the farms to new people', hint: 'Six poor families get good land. The old ones can never return.',
      effects: [{ grain: 14, scale: true }, { commons: -5 }, { lords: 4, why: 'Empty farms don\'t pay any rent.' }],
      outcome: `Six families come up from the south and bring in the harvest. In the village inn they are called the Straws, because the dead had drawn straws. One evening one of them asks what the name means. Everybody in the room gets up and goes home.`,
      council: { chancellor: ["We'll save the harvest. The village will never accept them.", "A neighbour is a neighbour. In a year they'll be dancing at each other's weddings.", "The new families slept in the beds of people who had been hanged, and everyone knew whose."] } },
    { id: 'stay', label: 'Leave them where they are', hint: 'You will see them every day, and so will every visitor.',
      effects: [{ dread: 3 }, { honor: 2 }, { lords: -3,
      why: 'Nobody likes to walk past those ploughs on the way to dinner.' }],
      outcome: `Soon a pair of birds has built a nest in the third plough. Envoys from other kingdoms ask what the ploughs are for, and you tell them. You can watch them change what they were about to say.`,
      council: { whisperer: ["Every visitor will ask about them. They'll be more careful with you afterwards.", "It will look as if you couldn't make up your mind. People will joke about it.", "Nobody jokes about six ploughs, once they have heard whose they were."] } },
  ],
});
decision({
  id: 'knife_stone', kind: 'chain', small: true, title: 'They are proud of the murder', scene: 'village', speaker: 'petitioner', speakerName: 'Your new tax collector',
  text: (S, c) => `Sixty people in {p}, your farming valley, confessed to killing your tax collector. ` + (c.k === 'fine' ? `You let them off with a fine.` : `You found out that he had robbed them, and you punished nobody.`) + ` Now they have put up a stone where he fell. It has all sixty names on it, and above them: WE DID IT.\nPeople come from other valleys to look at it. Your new tax collector has to walk past it with his bag full of money. He says that he can't sleep any more.`,
  options: [
    { id: 'leave', label: 'Let the stone stand', hint: 'Every tax collector will have to read it.',
      effects: [{ commons: 5,
      why: 'They had never met an honest one before.' }, { lords: -5,
      why: 'To them, the stone says that people may kill a servant of the crown.' }],
      outcome: `The new man becomes the most honest tax collector you have ever had. He knocks, he wipes his feet, and he gives the right change. One day they ask him in. He drinks a whole cup of tea with his back to the wall.`,
      council: { chancellor: ["Nobody will cheat them again. The lords will say that you allow people to boast of murder.", "They won't pay any more taxes there. Who would dare to ask for them?", "They had never minded paying taxes. They had minded being robbed."] } },
    { id: 'down', label: 'Have the stone broken up', hint: 'You will need soldiers to do it.',
      effects: [{ lords: 5,
      why: 'Nobody should boast about killing a servant of the crown.' }, { dread: 4 }, { commons: -6 }],
      outcome: `Your soldiers smash the stone and mend the road with the pieces. So for the rest of that year there are names lying in the road. The farmers know where each one is, and they drive around it.`,
      advocate: 'marshal', council: { marshal: ["They'll stand there and watch us do it, and they won't forget it.", "Without the stone, the whole story will be over in a month.", "They didn't need a stone to remember it. All sixty of them had been there."] } },
    { id: 'add', label: 'Add your own name to it', hint: 'He was your man. You were the one who sent him.',
      effects: [{ honor: 6 }, { commons: 4,
      why: 'You were the first who said that it was the crown\'s fault too.' }, { lords: -9,
      why: 'You have signed a confession of murder, and they serve you.' }],
      outcome: `There is some room left at the bottom. The mason asks if you are sure. When he has finished your name, the blacksmith comes out of his house and counts. "Sixty-one," he says. Then he asks you in to dinner.`,
      council: { whisperer: ["That street will never forget it. Your lords will be beside themselves.", "They'll think that you are mocking them, and they'll be furious.", "The dead man had robbed them with your seal on his bag. They had been waiting for somebody to admit it."] } },
  ],
});

wall({ who: 'Cissy', when: S => chose(S, 'childs_letter') === 'accept', text: 'Cissy, who is sad for you on Sundays, is here with her father. It isn\'t Sunday. She says it doesn\'t matter.' });
wall({ who: 'Arkle', when: S => chose(S, 'rope_broke') === 'levy' && chose(S, 'rope_luck') !== 'read', text: 'Colm Arkle, whom the rope wouldn\'t hang, is carrying arrows. Nobody wants to stand next to him.' });
wall({ who: 'the smith', when: S => chose(S, 'knife_stone') === 'add', text: 'The blacksmith whose street killed your tax collector has brought them all. "Sixty," he says, and waits. "Sixty-one," you say.' });
wall({ who: 'the smith gone', when: S => chose(S, 'all_held_knife') === 'tenth', text: 'Nobody has come from the street where you hanged six people. There is a gap where they would have stood.' });
wall({ who: 'Basil', when: S => chose(S, 'tax_pots') === 'let', text: 'Basil, who took the cooking pots from the poor, is guarding the back gate. Nothing has ever got past him.' });
wall({ who: 'Caspar', when: S => !!chose(S, 'honest_portrait') && chose(S, 'honest_portrait') !== 'kinder', text: 'Caspar Crane, who can only paint what he sees, is drawing the faces on the wall, while they are still here.' });
// ---------------------------------------------------------------------------------------- the other petitions of this pack
